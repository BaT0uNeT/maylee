package dev.maylee.fetcher;

import java.io.IOException;
import java.nio.file.Path;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

/**
 * Texte d'un prospectus PDF. Un PDF fait d'images donne un texte vide (pas d'OCR).
 */
final class FileFlyerSource {

    private FileFlyerSource() {
    }

    static String read(Path pdf) throws IOException {
        try (PDDocument document = Loader.loadPDF(pdf.toFile())) {
            return new PDFTextStripper().getText(document);
        }
    }
}
