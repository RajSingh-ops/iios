#stage 1 compiling to jar file
FROM maven:3.9-eclipse-temurin-25 AS build
WORKDIR /build
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn package -DskipTests

#creating jre container
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /build/target/*.jar backend.jar
ENTRYPOINT ["java","-jar","backend.jar"]