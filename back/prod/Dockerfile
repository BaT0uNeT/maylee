# Mise en ligne seulement. Depuis back/ : docker build -f prod/Dockerfile --build-arg MODULE=maylee-api .
FROM maven:3.9-eclipse-temurin-21 AS build
ARG MODULE=maylee-api
WORKDIR /back
COPY . .
# -am : construit aussi les modules dont il dépend (maylee-common…)
RUN mvn -q -pl $MODULE -am package -DskipTests && cp $MODULE/target/*.jar /app.jar

FROM eclipse-temurin:21-jre
COPY --from=build /app.jar /app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]
