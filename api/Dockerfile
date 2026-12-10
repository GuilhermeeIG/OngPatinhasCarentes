# Etapa 1: compila o projeto e gera o arquivo .jar
# (Java 17, a mesma versao do pom.xml)
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -q -DskipTests package

# Etapa 2: imagem final, so com o Java e o .jar
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar

# Perfil de producao e limite de memoria (o plano gratuito do Render tem 512 MB)
ENV SPRING_PROFILES_ACTIVE=prod
ENV JAVA_TOOL_OPTIONS="-Xmx300m -Xss512k"

CMD ["java", "-jar", "app.jar"]
