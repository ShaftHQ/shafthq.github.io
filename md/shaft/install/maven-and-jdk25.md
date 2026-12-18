# Maven and JDK 25 setup

Install JDK 25 LTS and Maven 3.9+, import io.github.shafthq:shaft-bom, and generate a new project.

Canonical HTML: https://docs.automatest.org/shaft/install/maven-and-jdk25
Hub Index: https://docs.automatest.org/llms.txt

# Maven and JDK 25 setup

SHAFT Engine builds and executes on Java 25 LTS and Maven 3.9+.

## Supported baseline

- SHAFT Engine: `10.4.20261217`
- Java: `25`
- Maven: `3.9+`

Verify your local toolchain before running Maven:

```bash
java -version && mvn -version
```

## Add shaft-bom to pom.xml

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>io.github.shafthq</groupId>
      <artifactId>shaft-bom</artifactId>
      <version>10.4.20261217</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>
```

## Verify headless execution

```bash
mvn test -Dallure.automaticallyOpen=false -Dallure.open=false
```

Need a pre-wired starter repository? Open the [SHAFT Project Generator](/project-generator) to export a ready-to-run Maven archive.

## Related

- [First test to Allure report](/shaft/walkthroughs/first-test-to-allure-report)
- [Agentic installer](/shaft/install/agentic-installer)
- [Properties generator and reference](/shaft/reference/properties/)
