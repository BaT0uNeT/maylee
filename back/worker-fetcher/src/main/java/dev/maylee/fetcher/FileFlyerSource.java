package dev.maylee.fetcher;

import java.io.IOException;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Texte d'un prospectus PDF, réduit à ses pages alimentaires puis nettoyé, pour tenir dans le quota de l'IA.
 * Un PDF fait d'images donne un texte vide (pas d'OCR).
 */
final class FileFlyerSource {

    private static final Logger log = LoggerFactory.getLogger(FileFlyerSource.class);

    // Prix au kilo ou au litre, bandeau mangerbouger.fr, rayon frais/surgelé, calibre de fruits, matière grasse.
    // Les pages bricolage, sport, maison… n'en ont pas ; une page mélangée est gardée, l'IA fait le tri fin.
    // \h plutôt qu'une espace : le PDF met souvent des espaces insécables.
    private static final Pattern FOOD_MARKER =
            Pattern.compile("1\\h?(kg|L)\\h?[=:]|mangerbouger|Rayon\\h|Catégorie\\h1|Mat\\. Gr\\.");

    // Espaces, insécables compris, et caractères de contrôle (ex. \u0007 issu des polices du PDF)
    private static final Pattern SPACES = Pattern.compile("[\\h\\p{Cntrl}]+");

    // Références d'article et prix au kilo ou au litre
    private static final Pattern NOISE = Pattern.compile("n[o°] ?\\d+(/\\d+)*|\\( ?1 ?(kg|L) ?[=:][^)]*\\)");

    // Prix, quantité ou offre Lidl Plus : une ligne qui en porte est toujours gardée
    private static final Pattern USEFUL = Pattern.compile("\\d+\\.\\d{2}|\\d ?(g|kg|L|cl|ml)\\b|Lidl Plus");

    private FileFlyerSource() {
    }

    static String read(Path pdf) throws IOException {
        try (PDDocument document = Loader.loadPDF(pdf.toFile())) {
            PDFTextStripper stripper = new PDFTextStripper();
            StringBuilder text = new StringBuilder();
            int kept = 0;
            for (int page = 1; page <= document.getNumberOfPages(); page++) {
                stripper.setStartPage(page);
                stripper.setEndPage(page);
                String pageText = stripper.getText(document);
                if (FOOD_MARKER.matcher(pageText).find()) {
                    text.append(pageText);
                    kept++;
                }
            }
            String cleaned = clean(text.toString());
            log.info("{} pages alimentaires gardées sur {}, {} caractères nettoyés en {}",
                    kept, document.getNumberOfPages(), text.length(), cleaned.length());
            return cleaned;
        }
    }

    // Retire ce qui n'aide pas l'IA :
    // - les espaces en trop, les références d'article (« no80616 ») et les prix au kilo (« (1 kg = 2,38 €) ») ;
    // - les bouts de texte écrit en biais, éclatés en lignes de 1 à 3 lettres (« Or / igi / ne » pour « Origine ») ;
    //   une ligne avec un chiffre est gardée (« -2€ », « x2 ») ;
    // - les lignes répétées sur plusieurs pages (mentions légales, « Offre Flash », « Rayon », semaine…),
    //   sauf si elles portent un prix, une quantité ou « Lidl Plus ».
    private static String clean(String text) {
        List<String> lines = text.lines()
                .map(line -> NOISE.matcher(SPACES.matcher(line).replaceAll(" ")).replaceAll("").strip())
                .filter(line -> line.length() > 3 || line.chars().anyMatch(Character::isDigit))
                .toList();
        Map<String, Long> counts = lines.stream().collect(Collectors.groupingBy(Function.identity(), Collectors.counting()));
        return lines.stream()
                .filter(line -> counts.get(line) < 3 || USEFUL.matcher(line).find())
                .collect(Collectors.joining("\n"));
    }
}
