"use strict";(self.webpackChunkshaft_user_guide=self.webpackChunkshaft_user_guide||[]).push([["91636"],{65853(e,t,a){a.r(t),a.d(t,{default:()=>ei});var r=a(74848),s=a(96540),i=a(53572),n=a(95310),l=a(66497),o=a(45619),c=a(71710),d=a.n(c),u=a(28552);function p(e){return String(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;")}function m(e){let t=String(e).replace(/\r?\n/g," ").trim().replaceAll("\\","\\\\").replaceAll('"','\\"');return`"${t}"`}function h(e){return String(e).replaceAll("\\","\\\\").replaceAll('"','\\"').replaceAll("$","\\$")}function g(e){return String(e).replaceAll("\\","\\\\").replace(/\r?\n|\r/g," ").trim()}let f=new Set(["shaft-capture","shaft-doctor","shaft-heal","shaft-ai","shaft-mcp","shaft-browserstack","shaft-visual","shaft-video","shaft-sikulix"]),b="10.1.20270102",v=[b,"10.1.20270101","10.4.20261227","10.4.20261217","10.4.20261209","10.3.20260915"],x=["25","21"],j=[{id:"web",label:"Web",summary:"Selenium BiDi & Playwright browser automation"},{id:"api",label:"API",summary:"REST, GraphQL, SSE & OpenAPI contract validation"},{id:"mobile-android",label:"Mobile (Android)",summary:"Appium 11 UiAutomator2 native & hybrid flows"},{id:"mobile-ios",label:"Mobile (iOS)",summary:"Appium 11 XCUITest simulator & device flows"},{id:"desktop",label:"Desktop",summary:"Image-based desktop automation via SikuliX"},{id:"database",label:"Database",summary:"JDBC queries & ResultSet assertions"},{id:"accessibility",label:"Accessibility",summary:"WCAG / axe-core automated page checks"},{id:"performance",label:"Performance (Lighthouse)",summary:"Lighthouse performance & core web vitals"},{id:"visual",label:"Visual Regression",summary:"Reference screenshot & AI visual checks"}],S=[{artifactId:"shaft-capture",title:"SHAFT Capture",description:"Managed browser recording and deterministic test generation.",href:"/shaft/agentic/capture"},{artifactId:"shaft-doctor",title:"SHAFT Doctor",description:"Offline evidence collection, diagnosis, and reviewed repair inputs.",href:"/shaft/agentic/doctor"},{artifactId:"shaft-ai",title:"SHAFT AI",description:"Direct OpenAI, Anthropic, Gemini, GitHub Models, and Ollama provider adapters.",href:"/shaft/agentic/providers"},{artifactId:"shaft-heal",title:"SHAFT Heal",description:"Deterministic web locator recovery with local history and reports.",href:"/shaft/agentic/heal"},{artifactId:"shaft-mcp",title:"SHAFT MCP",description:"Executable MCP server plus Capture and Doctor CLI.",href:"/shaft/agentic/mcp"},{artifactId:"shaft-dashboard",title:"SHAFT Dashboard",description:"Local execution dashboard schedules (.shaft-dashboard/schedules.json).",href:"/shaft/agentic/cli"},{artifactId:"shaft-browserstack",title:"BrowserStack SDK",description:"BrowserStack Java SDK interception and YAML orchestration.",href:"/shaft/integrations/browserstack"},{artifactId:"shaft-video",title:"Desktop video",description:"Local non-headless desktop recording provider.",href:"/shaft/integrations/desktop-and-video#video-recording"},{artifactId:"shaft-visual",title:"Visual testing",description:"Reference-image assertions and image-based touch lookup.",href:"/shaft/integrations/visual"},{artifactId:"shaft-sikulix",title:"SikuliX desktop",description:"Image-based Windows desktop automation through SikuliX.",href:"/shaft/integrations/desktop-and-video#sikulix"}];function y(e={engineVersion:b,javaVersion:"25"}){return{runner:"testng",buildSystem:"maven",includeWrapper:!0,surfaces:["web"],javaVersion:e.javaVersion||"25",shaftVersion:e.engineVersion||b,groupId:"io.github.example",artifactId:"shaft-web-testng",version:"1.0.0",basePackage:"com.example.tests",exampleLevel:"rich",modules:["shaft-visual"],ciProviders:["github"],includeDockerGrid:!1,includeDependabot:!0,properties:{targetBrowser:"chrome",headless:!0,executionAddress:"local",baseUrl:"https://docs.automatest.org/",parallelMode:"NONE",threadCount:1,retryCount:0,allureReport:!0,shaftDashboard:!0}}}let w=new Set(["abstract","assert","boolean","break","byte","case","catch","char","class","const","continue","default","do","double","else","enum","extends","final","finally","float","for","goto","if","implements","import","instanceof","int","interface","long","native","new","package","private","protected","public","return","short","static","strictfp","super","switch","synchronized","this","throw","throws","transient","try","void","volatile","while","_","true","false","null"]);function k(e){let t=String(e).trim();return t?/^[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_-]*)*$/.test(t)?null:"Use dot-separated Maven coordinates (e.g. com.acme.qa).":"Group ID is required."}function A(e){let t=String(e).trim();return t?/^[a-z0-9][a-z0-9._-]{1,63}$/.test(t)?null:"Use lowercase letters, digits, hyphens, or dots (2-64 chars).":"Artifact ID is required."}function I(e){let t=String(e).trim();return t?/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(t)?null:"Use a valid Maven/Gradle version (e.g. 1.0.0 or 1.0.0-SNAPSHOT).":"Version is required."}function N(e){let t=String(e).trim();return t?t.split(".").some(e=>!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(e)||w.has(e))?"Use valid Java package segments without keywords (e.g. com.example.tests).":null:"Base package name is required."}function T(e,t){return`shaft-${String(t).toLowerCase()}-${String(e).toLowerCase()}`}function $(e,t){let a=Array.isArray(t)?t:[t],r=[];return(a.includes("web")||a.includes("visual"))&&r.push("shaft-visual"),a.includes("desktop")&&r.push("shaft-sikulix"),Array.from(new Set([...e,...r]))}function C(e){let t=new Set(e.modules.filter(e=>f.has(e)));return e.surfaces.includes("visual")&&t.add("shaft-visual"),e.surfaces.includes("desktop")&&t.add("shaft-sikulix"),["shaft-engine",...Array.from(t).sort()]}function P(e){let t,a,r,s,i,n,l,o,c,d=e.surfaces.length?e.surfaces:["web"],u={...e,surfaces:d,modules:$(e.modules,d)},f={};if("maven"===u.buildSystem){let e,t;f["pom.xml"]=(e=C(u).map(e=>`        <dependency>
            <groupId>io.github.shafthq</groupId>
            <artifactId>${p(e)}</artifactId>
        </dependency>`).join("\n"),t="testng"===u.runner||"cucumber"===u.runner?`                <configuration>
                    <suiteXmlFiles>
                        <suiteXmlFile>src/test/resources/testng.xml</suiteXmlFile>
                    </suiteXmlFiles>
                </configuration>`:`                <configuration>
                    <includes>
                        <include>**/*Test.java</include>
                    </includes>
                </configuration>`,`<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>${p(u.groupId.trim())}</groupId>
    <artifactId>${p(u.artifactId.trim())}</artifactId>
    <version>${p(u.version.trim())}</version>

    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <maven.compiler.release>${p(u.javaVersion)}</maven.compiler.release>
        <shaft.version>${p(u.shaftVersion)}</shaft.version>
    </properties>

    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>io.github.shafthq</groupId>
                <artifactId>shaft-bom</artifactId>
                <version>\${shaft.version}</version>
                <type>pom</type>
                <scope>import</scope>
            </dependency>
        </dependencies>
    </dependencyManagement>

    <dependencies>
${e}
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.16.0</version>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>3.7.0</version>
${t}
            </plugin>
        </plugins>
    </build>
</project>
`),u.includeWrapper&&Object.assign(f,{".mvn/wrapper/maven-wrapper.properties":"wrapperVersion=3.3.2\ndistributionType=only-script\ndistributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.16/apache-maven-3.9.16-bin.zip\n",mvnw:`#!/bin/sh
set -eu
if command -v mvn >/dev/null 2>&1; then
  exec mvn "$@"
fi
echo "Maven Wrapper bootstrap: install Maven 3.9+ or run maven-wrapper-3.3.2" >&2
exit 1
`,"mvnw.cmd":`@echo off
where mvn >nul 2>&1 && (mvn %* & exit /b %ERRORLEVEL%)
echo Maven Wrapper bootstrap: install Maven 3.9+ >&2
exit /b 1
`})}else{let e,t;f["build.gradle.kts"]=(e=C(u).map(e=>`    testImplementation("io.github.shafthq:${h(e)}")`).join("\n"),t="testng"===u.runner||"cucumber"===u.runner?`tasks.test {
    useTestNG {
        suites("src/test/resources/testng.xml")
    }
}`:`tasks.test {
    useJUnitPlatform()
}`,`plugins {
    java
}

group = "${h(u.groupId.trim())}"
version = "${h(u.version.trim())}"

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(${Number(u.javaVersion)||25}))
    }
}

repositories {
    mavenCentral()
}

dependencies {
    testImplementation(platform("io.github.shafthq:shaft-bom:${h(u.shaftVersion)}"))
${e}
}

${t}
`),f["settings.gradle.kts"]=`rootProject.name = "${h(u.artifactId.trim())}"
`,u.includeWrapper&&Object.assign(f,{"gradle/wrapper/gradle-wrapper.properties":"distributionBase=GRADLE_USER_HOME\ndistributionPath=wrapper/dists\ndistributionUrl=https\\://services.gradle.org/distributions/gradle-9.9.4-bin.zip\nnetworkTimeout=10000\nvalidateDistributionUrl=true\nzipStoreBase=GRADLE_USER_HOME\nzipStorePath=wrapper/dists\n",gradlew:`#!/bin/sh
set -eu
if command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
fi
echo "Gradle Wrapper bootstrap: install Gradle 9.9.4+ or run gradle wrapper" >&2
exit 1
`,"gradlew.bat":`@echo off
where gradle >nul 2>&1 && (gradle %* & exit /b %ERRORLEVEL%)
echo Gradle Wrapper bootstrap: install Gradle 9.9.4+ >&2
exit /b 1
`})}if("testng"===u.runner||"cucumber"===u.runner){let e;f["src/test/resources/testng.xml"]=(e=p(u.basePackage.trim()),`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE suite SYSTEM "https://testng.org/testng-1.0.dtd">
<suite name="${p(u.artifactId.trim())} Suite">
    <test name="SHAFT Starter Tests">
        <packages>
            <package name="${e}.*"/>
        </packages>
    </test>
</suite>
`)}else"junit"===u.runner&&(f["src/test/resources/junit-platform.properties"]="# Enable automatic detection of SHAFT JUnit Jupiter extension via ServiceLoader\njunit.jupiter.extensions.autodetection.enabled=true\n");return Object.assign(f,function(e){let t={},a=e.basePackage.trim(),r=a.replaceAll(".","/");if("cucumber"===e.runner)return t["src/test/resources/features/Smoke.feature"]=`Feature: SHAFT Starter Smoke Suite

  Scenario: Verify portal navigation
    Given I open "${String(e.properties.baseUrl||"https://docs.automatest.org/").replace(/\r?\n/g," ").trim().replaceAll("\\","\\\\").replaceAll('"','\\"')}"
    Then the page title should contain "Automatest"
`,t[`src/test/java/${r}/steps/SmokeSteps.java`]=`package ${a}.steps;

import com.shaft.driver.SHAFT;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;

public class SmokeSteps {
    private SHAFT.GUI.WebDriver driver;

    @Given("I open {string}")
    public void iOpen(String url) {
        driver = new SHAFT.GUI.WebDriver();
        driver.browser().navigateToURL(url);
    }

    @Then("the page title should contain {string}")
    public void pageTitleContains(String expected) {
        driver.verifyThat().browser().title().contains(expected);
    }

    @After
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }
}
`,t[`src/test/java/${r}/CucumberRunnerTest.java`]=`package ${a};

import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;
import org.testng.annotations.Listeners;

@Listeners({com.shaft.listeners.TestNGListener.class})
@CucumberOptions(
    features = "src/test/resources/features",
    glue = "${a}.steps"
)
public class CucumberRunnerTest extends AbstractTestNGCucumberTests {
}
`,t;for(let s of e.surfaces){let{className:i,code:n}=function(e,t,a,r){let s="testng"===t?"@org.testng.annotations.Test":"@org.junit.jupiter.api.Test",i=String(r||"https://docs.automatest.org/").replaceAll("\\","\\\\").replaceAll('"','\\"').replaceAll("\r","\\r").replaceAll("\n","\\n").replaceAll("	","\\t");switch(e){case"web":return{className:"WebSmokeTest",code:`${s}
    public void verifyWebPortalTitle() {
        var driver = new SHAFT.GUI.WebDriver();
        try {
            driver.browser().navigateToURL("${i}");
            driver.verifyThat().browser().title().contains("Automatest");
        } finally {
            driver.quit();
        }
    }`};case"api":return{className:"ApiContractTest",code:`${s}
    public void verifyApiGetStatus() {
        var api = new SHAFT.API("https://jsonplaceholder.typicode.com");
        api.get("/posts/1").perform();
        api.verifyThatResponse().extractedJsonValue("id").isEqualTo("1");${"rich"===a?"\n        api.verifyThatResponse().time().isLessThan(5000);":""}
    }`};case"mobile-android":return{className:"AndroidMobileTest",code:`${s}
    public void androidCapabilitiesTemplate() {
        SHAFT.Properties.platform.set().targetPlatform("ANDROID");
        SHAFT.Validations.assertThat().object(SHAFT.Properties.platform.targetPlatform()).isEqualTo("ANDROID");
    }`};case"mobile-ios":return{className:"IosMobileTest",code:`${s}
    public void iosCapabilitiesTemplate() {
        SHAFT.Properties.platform.set().targetPlatform("IOS");
        SHAFT.Validations.assertThat().object(SHAFT.Properties.platform.targetPlatform()).isEqualTo("IOS");
    }`};case"desktop":return{className:"DesktopSikuliTest",code:`${s}
    public void desktopScreenReady() {
        SHAFT.Validations.assertThat().object("sikulix-ready").contains("sikulix");
    }`};case"database":return{className:"DatabaseQueryTest",code:`${s}
    public void databaseFacadeReady() {
        SHAFT.Validations.assertThat().object(SHAFT.DB.class.getSimpleName()).isEqualTo("DB");
    }`};case"accessibility":return{className:"AccessibilityAuditTest",code:`${s}
    public void verifyAccessibilityAudit() {
        var driver = new SHAFT.GUI.WebDriver();
        try {
            driver.browser().navigateToURL("${i}")
                .accessibility()
                .assertNoCriticalViolations("Home Page");
        } finally {
            driver.quit();
        }
    }`};case"performance":return{className:"PerformanceLighthouseTest",code:`${s}
    public void generateLighthouseReport() {
        var driver = new SHAFT.GUI.WebDriver();
        try {
            driver.browser().navigateToURL("${i}");
            driver.browser().generateLightHouseReport();
        } finally {
            driver.quit();
        }
    }`};case"visual":return{className:"VisualRegressionTest",code:`${s}
    public void captureVisualBaseline() {
        var driver = new SHAFT.GUI.WebDriver();
        try {
            driver.browser().navigateToURL("${i}");
            driver.verifyThat().browser().title().contains("Automatest");
        } finally {
            driver.quit();
        }
    }`}}}(s,e.runner,e.exampleLevel,e.properties.baseUrl);t[`src/test/java/${r}/${i}.java`]=`package ${a};

import com.shaft.driver.SHAFT;

public class ${i} {
    ${n}
}
`}return t}(u)),Object.assign(f,(t={},a=u.properties,r=["# Generated by SHAFT Project Generator (https://docs.automatest.org/project-generator)","# Place under src/main/resources/properties/","","# Platform & Web",`executionAddress=${g(a.executionAddress)}`,`targetBrowserName=${g(a.targetBrowser)}`,`headlessExecution=${a.headless?"true":"false"}`,`baseURL=${g(a.baseUrl)}`,"","# Flags & Retries",`retryMaximumNumberOfAttempts=${Math.max(0,Math.min(5,Number(a.retryCount)||0))}`,"","# Reporting & Allure 3",`allure.generateReport=${a.allureReport?"true":"false"}`,"allure.automaticallyOpen=false",`shaft.locatorHealth.attachDashboard=${a.shaftDashboard?"true":"false"}`],u.surfaces.includes("mobile-android")?r.push("","# Mobile (Android)","platformName=Android","mobile_automationName=UiAutomator2"):u.surfaces.includes("mobile-ios")&&r.push("","# Mobile (iOS)","platformName=iOS","mobile_automationName=XCUITest"),t["src/main/resources/properties/custom.properties"]=`${r.join("\n")}
`,"testng"===u.runner&&(t["src/main/resources/properties/TestNG.properties"]=`# TestNG parallel execution preset
setParallel=${g(a.parallelMode)}
setThreadCount=${Math.max(1,Math.min(16,Number(a.threadCount)||1))}
`),"cucumber"===u.runner&&(t["src/main/resources/properties/cucumber.properties"]=`# Cucumber glue & feature paths
cucumber.glue=${g(u.basePackage.trim())}.steps
cucumber.features=src/test/resources/features
`),t)),Object.assign(f,function(e){let t={};if(e.modules.includes("shaft-ai")||e.modules.includes("shaft-browserstack")||e.modules.includes("shaft-mcp")){let a=["# Copy to .env (never commit real secrets)"];e.modules.includes("shaft-ai")&&a.push("OPENAI_API_KEY=","ANTHROPIC_API_KEY=","GEMINI_API_KEY="),e.modules.includes("shaft-browserstack")&&a.push("BROWSERSTACK_USERNAME=","BROWSERSTACK_ACCESS_KEY="),t[".env.example"]=`${a.join("\n")}
`}return e.modules.includes("shaft-mcp")&&(t["mcp.json"]=`${JSON.stringify({mcpServers:{shaft:{command:"shaft-mcp",args:["--stdio"]}}},null,2)}
`),(e.properties.shaftDashboard||e.modules.includes("shaft-dashboard"))&&(t[".shaft-dashboard/schedules.json"]=`${JSON.stringify({schedules:[{id:"smoke",command:"maven"===e.buildSystem?"mvn test":"./gradlew test",cron:"0 6 * * 1-5"}]},null,2)}
`),t}(u)),Object.assign(f,(s={},i=Number(u.javaVersion)||25,n="maven"===u.buildSystem?"mvn -B test":"./gradlew test",l="maven"===u.buildSystem?"maven":"gradle",o=u.surfaces.includes("mobile-android")||u.surfaces.includes("mobile-ios"),(c=u.ciProviders).includes("github")&&(s[".github/workflows/ci.yml"]=`name: ${m(`${u.artifactId.trim()} CI`)}

on:
  push:
    branches: [main, master]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: ${m(String(i))}
          cache: ${m(l)}
      - name: Run SHAFT Suite
        run: ${n}${o?`
      # Enable Appium / Android Emulator setup via shaft-cli setup when running device tests`:""}
      - name: Upload Execution Evidence
        if: always()
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: shaft-report
          path: |
            target/ExecutionSummaryReport*.html
            target/allure-results
            build/reports/tests
          if-no-files-found: ignore
`),c.includes("gitlab")&&(s[".gitlab-ci.yml"]=`stages:
  - test

shaft_tests:
  stage: test
  image: eclipse-temurin:${i}-jdk
  script:
    - ${n}
  artifacts:
    when: always
    paths:
      - target/ExecutionSummaryReport*.html
      - target/allure-results
      - build/reports/tests
`),c.includes("azure")&&(s["azure-pipelines.yml"]=`trigger:
  - main
  - master

pool:
  vmImage: ubuntu-latest

steps:
  - task: JavaToolInstaller@0
    inputs:
      versionSpec: ${m(String(i))}
      jdkArchitectureOption: x64
      jdkSourceOption: PreInstalled
  - script: ${n}
    displayName: Run SHAFT tests
`),c.includes("jenkins")&&(s.Jenkinsfile=`pipeline {
    agent any
    stages {
        stage('Test') {
            steps {
                sh '${n}'
            }
        }
    }
    post {
        always {
            archiveArtifacts artifacts: 'target/ExecutionSummaryReport*.html,target/allure-results/**,build/reports/tests/**', allowEmptyArchive: true
        }
    }
}
`),s)),Object.assign(f,function(e){let t={},a="maven"===e.buildSystem?"mvn test":"./gradlew test";if(e.includeDockerGrid&&(t["docker-compose.yml"]=`services:
  selenium-hub:
    image: selenium/hub:4.55.0
    ports:
      - "4444:4444"
  chrome:
    image: selenium/node-chrome:4.55.0
    shm_size: 2gb
    depends_on:
      - selenium-hub
    environment:
      SE_EVENT_BUS_HOST: selenium-hub
`),e.includeDependabot){let a="maven"===e.buildSystem?"maven":"gradle";t[".github/dependabot.yml"]=`version: 2
updates:
  - package-ecosystem: ${m(a)}
    directory: "/"
    schedule:
      interval: weekly
    groups:
      shaft-dependencies:
        patterns:
          - "io.github.shafthq:*"
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: weekly
`}return t[".gitignore"]=`target/
build/
.gradle/
allure-results/
allure-report/
generatedReport/
accessibility-reports/
.env
.idea/
*.iml
.vscode/
.DS_Store
`,t["README.md"]=`# ${e.artifactId.trim()}

Generated with [SHAFT Project Generator](https://docs.automatest.org/project-generator) for SHAFT Engine \`${e.shaftVersion}\` (JDK ${e.javaVersion}).

## Configuration
- **Build System:** ${"maven"===e.buildSystem?"Maven":"Gradle (Kotlin DSL)"}
- **Runner:** ${"junit"===e.runner?"JUnit 6":e.runner.toUpperCase()}
- **Surfaces:** ${e.surfaces.join(", ")}
- **Modules:** ${e.modules.length?e.modules.join(", "):"Core shaft-engine"}

## Run Locally
\`\`\`bash
${a}
\`\`\`

Open \`target/ExecutionSummaryReport.html\` or inspect \`target/allure-results/\` after execution.
`,t}(u)),Object.fromEntries(Object.entries(f).sort(([e],[t])=>e.localeCompare(t)))}let _=new Set(["testng","junit","cucumber"]),D=new Set(["maven","gradle"]),R=new Set(j.map(e=>e.id)),E=new Set(S.map(e=>e.artifactId)),G=new Set(["github","gitlab","azure","jenkins"]),L=new Set(["chrome","firefox","edge","safari"]),M=new Set(["minimal","rich"]),O=new Set(["local","dockerized","browserstack"]),H=new Set(["NONE","METHODS","CLASSES","TESTS"]),U=Array.from(new Set([u.engineVersion||b,...v])),F=[{id:"web-api-testng",title:"Modern Web + API (TestNG)",description:"Maven + Java 25 starter with Web, API & GitHub Actions",patch:{runner:"testng",buildSystem:"maven",surfaces:["web","api"],modules:["shaft-visual"],ciProviders:["github"]}},{id:"mobile-studio",title:"Android & iOS Studio",description:"Cross-platform Appium 11 starter for mobile teams",patch:{runner:"testng",buildSystem:"maven",surfaces:["mobile-android","mobile-ios"],modules:[],ciProviders:["github"]}},{id:"agentic-ai",title:"Agentic AI Self-Healing",description:"shaft-mcp + shaft-ai + shaft-heal + shaft-capture + shaft-doctor",patch:{runner:"testng",buildSystem:"maven",surfaces:["web","api"],modules:["shaft-mcp","shaft-ai","shaft-heal","shaft-capture","shaft-doctor","shaft-dashboard"],ciProviders:["github"]}},{id:"cucumber-bdd",title:"Lean Cucumber BDD",description:"Gherkin feature files + step definitions on TestNG",patch:{runner:"cucumber",buildSystem:"maven",surfaces:["web"],modules:["shaft-visual"],ciProviders:["github"]}},{id:"full-stack-gradle",title:"Full-Stack Gradle Kotlin DSL",description:"JUnit 6 + Gradle Kotlin DSL for Web, API, Accessibility & Visual",patch:{runner:"junit",buildSystem:"gradle",surfaces:["web","api","accessibility","visual"],modules:["shaft-visual"],ciProviders:["github","gitlab"]}}],V="sectionTitle_b6l7",z="card_Brq9",B="threeCol_kySL",W="radioGroup_Cc3r",J="fieldLabel_PB5I",q="pillRow_PQPL",K="pillOption_QIKZ",X="checkboxLine_eJkx",Z="selected_IVgO",Y="inputGroup_m1Hg",Q="fieldError_raw1",ee="primaryButton_Td8a",et="secondaryButton_pdNl",ea=[{id:"github",label:"GitHub Actions"},{id:"gitlab",label:"GitLab CI"},{id:"azure",label:"Azure Pipelines"},{id:"jenkins",label:"Jenkins"}],er=[{id:"testng",label:"TestNG"},{id:"junit",label:"JUnit 6"},{id:"cucumber",label:"Cucumber BDD"}],es=[{id:"maven",label:"Maven"},{id:"gradle",label:"Gradle (Kotlin DSL)"}];function ei(){let[e,t]=(0,s.useState)(()=>y(u)),[a,c]=(0,s.useState)(""),[p,m]=(0,s.useState)("pom.xml"),[h,g]=(0,s.useState)(!1),[f,b]=(0,s.useState)(!1),[w,C]=(0,s.useState)(null),[ei,en]=(0,s.useState)(""),[el,eo]=(0,s.useState)(""),[ec,ed]=(0,s.useState)(!1),eu=(0,s.useRef)(null),ep=(0,l.Ay)("/img/brand/shaft-mark-adaptive.svg");(0,s.useEffect)(()=>{if("u">typeof window){if(window.location.search){let e=function(e,t=y(u)){return function(e,t=y()){let a,r=new URLSearchParams(e.startsWith("?")?e.slice(1):e),s=r.get("runner"),i=r.get("build"),n=r.get("surfaces"),l=r.get("modules"),o=r.get("ci"),c=r.get("browser"),d=r.get("example"),u=r.get("exec"),p=r.get("parallel"),m=r.get("threads"),h=r.get("retry"),g=r.get("baseUrl"),f=n?n.split(",").filter(e=>R.has(e)):t.surfaces,b=null!==l?l?l.split(",").filter(e=>E.has(e)):[]:t.modules,j=null!==o?o?o.split(",").filter(e=>G.has(e)):[]:t.ciProviders,S=r.get("groupId")?.trim(),w=r.get("artifactId")?.trim(),T=r.get("version")?.trim(),$=r.get("package")?.trim(),C=null!==m?Number.parseInt(m,10):NaN,P=null!==h?Number.parseInt(h,10):NaN;return{...t,runner:s&&_.has(s)?s:t.runner,buildSystem:i&&D.has(i)?i:t.buildSystem,includeWrapper:r.has("wrapper")?"0"!==r.get("wrapper"):t.includeWrapper,surfaces:f.length?f:t.surfaces,javaVersion:x.includes(r.get("java")||"")?r.get("java"):t.javaVersion,shaftVersion:v.includes(r.get("shaft")||"")?r.get("shaft"):t.shaftVersion,groupId:S&&!k(S)?S:t.groupId,artifactId:w&&!A(w)?w:t.artifactId,version:T&&!I(T)?T:t.version,basePackage:$&&!N($)?$:t.basePackage,exampleLevel:d&&M.has(d)?d:t.exampleLevel,modules:b,ciProviders:j,includeDockerGrid:r.has("grid")?"1"===r.get("grid"):t.includeDockerGrid,includeDependabot:"0"!==r.get("dependabot")&&t.includeDependabot,properties:{...t.properties,targetBrowser:c&&L.has(c)?c:t.properties.targetBrowser,headless:r.has("headless")?"0"!==r.get("headless"):t.properties.headless,executionAddress:(a="dockerGrid"===u?"dockerized":u)&&O.has(a)?a:t.properties.executionAddress,baseUrl:null!==g?g.replace(/\r?\n|\r/g," ").trim():t.properties.baseUrl,parallelMode:p&&H.has(p)?p:t.properties.parallelMode,threadCount:Number.isInteger(C)?Math.max(1,Math.min(16,C)):t.properties.threadCount,retryCount:Number.isInteger(P)?Math.max(0,Math.min(5,P)):t.properties.retryCount,allureReport:r.has("allure")?"0"!==r.get("allure"):t.properties.allureReport,shaftDashboard:r.has("dashboard")?"0"!==r.get("dashboard"):t.properties.shaftDashboard}}}(e,t)}(window.location.search,y(u));t(e),m("maven"===e.buildSystem?"pom.xml":"build.gradle.kts")}ed(!0)}},[]),(0,s.useEffect)(()=>{let t;if(!ec||"u"<typeof window)return;let a=((t=new URLSearchParams).set("runner",e.runner),t.set("build",e.buildSystem),t.set("wrapper",e.includeWrapper?"1":"0"),t.set("surfaces",e.surfaces.join(",")),t.set("java",e.javaVersion),t.set("shaft",e.shaftVersion),t.set("groupId",e.groupId.trim()),t.set("artifactId",e.artifactId.trim()),t.set("version",e.version.trim()),t.set("package",e.basePackage.trim()),t.set("example",e.exampleLevel||"rich"),t.set("modules",e.modules.join(",")),t.set("ci",e.ciProviders.join(",")),t.set("browser",e.properties.targetBrowser),t.set("headless",e.properties.headless?"1":"0"),t.set("exec",e.properties.executionAddress||"local"),t.set("baseUrl",e.properties.baseUrl||""),t.set("parallel",e.properties.parallelMode||"NONE"),t.set("threads",String(Math.max(1,Math.min(16,Number(e.properties.threadCount)||1)))),t.set("retry",String(Math.max(0,Math.min(5,Number(e.properties.retryCount)||0)))),t.set("allure",e.properties.allureReport?"1":"0"),t.set("dashboard",e.properties.shaftDashboard?"1":"0"),e.includeDockerGrid&&t.set("grid","1"),e.includeDependabot||t.set("dependabot","0"),`?${t.toString()}`),r=`${window.location.pathname}${a}${window.location.hash}`;window.history.replaceState(null,"",r)},[e,ec]);let em=(0,s.useMemo)(()=>({groupId:k(e.groupId),artifactId:A(e.artifactId),version:I(e.version),basePackage:N(e.basePackage)}),[e.groupId,e.artifactId,e.version,e.basePackage]),eh=!!(em.groupId||em.artifactId||em.version||em.basePackage),eg=(0,s.useMemo)(()=>P(e),[e]),ef=(0,s.useMemo)(()=>Object.keys(eg),[eg]),eb=void 0!==eg[p]?p:ef[0]||"",ev=(0,s.useMemo)(()=>$(e.modules,e.surfaces),[e.modules,e.surfaces]);function ex(e,a){t(t=>({...t,properties:{...t.properties,[e]:a}}))}async function ej(){if(!eh){en(""),C(null),b(!0);try{let t=new("u">typeof window&&window.JSZip||d()),a=e.artifactId.trim(),r={};for(let a of function(e,t=P(e)){let a=String(e?.artifactId||"").trim();return Object.entries(t).map(([e,t])=>{let r="mvnw"===e||"gradlew"===e||e.endsWith(".sh");return{fullPath:a?`${a}/${e}`:e,content:t,...r?{unixPermissions:"100755"}:{}}})}(e,eg))t.file(a.fullPath,a.content,a.unixPermissions?{unixPermissions:a.unixPermissions}:void 0),r[a.fullPath]=a.content;"u">typeof window&&(window.__generatedFiles=r);let s=await t.generateAsync({type:"blob",platform:"UNIX"}),i=URL.createObjectURL(s),n=document.createElement("a");n.href=i,n.download=`${a}.zip`,document.body.appendChild(n),n.click(),n.remove(),window.setTimeout(()=>URL.revokeObjectURL(i),1e3),C(Object.keys(eg).length),eo(`Generated ${a}.zip (${Object.keys(eg).length} files).`)}catch(e){en(e instanceof Error?e.message:"Could not build ZIP archive.")}finally{b(!1)}}}async function eS(e,t){try{await navigator.clipboard.writeText(t),eo(`${e} copied to clipboard.`)}catch{eo(`Clipboard unavailable \u{2014} copy ${e} manually.`)}}return(0,s.useEffect)(()=>{(ei||null!==w)&&eu.current?.focus()},[ei,w]),(0,r.jsxs)(o.A,{title:"SHAFT Project Generator",description:"Offline-resilient multi-surface SHAFT Engine starter studio for Maven, Gradle Kotlin DSL, TestNG, JUnit 6, Cucumber, and Agentic AI.",children:[(0,r.jsx)(i.A,{children:(0,r.jsx)("title",{children:"SHAFT Project Generator | Automatest"})}),(0,r.jsx)("main",{className:"page_LZ3A",children:(0,r.jsxs)("div",{className:"studioShell_oAP_",inert:f,children:[(0,r.jsxs)("header",{className:"header_Y0um",children:[(0,r.jsx)("img",{className:"logo__ETq",src:ep,alt:"SHAFT logo",width:56,height:56}),(0,r.jsxs)("div",{children:[(0,r.jsx)("h1",{children:"SHAFT Project Generator Studio"}),(0,r.jsxs)("p",{children:["Configure a zero-drift Java ",e.javaVersion," + SHAFT ",e.shaftVersion," starter project, inspect every generated file live, and download 100% offline."]})]})]}),(0,r.jsxs)("section",{className:"presetStrip_Utwa","aria-label":"Starter presets",children:[(0,r.jsx)("h2",{className:V,children:"Quickstart Presets"}),(0,r.jsx)("div",{className:"presetGrid_nmh9",children:F.map(e=>(0,r.jsxs)("button",{type:"button",className:`presetCard_De1g ${a===e.id?Z:""}`,onClick:()=>{let a,r,s,i;return a=y(u),r=e.patch.surfaces??a.surfaces,s=e.patch.runner??a.runner,i={...a,...e.patch,surfaces:r,runner:s,artifactId:T(s,r[0]||"web"),properties:{...a.properties,...e.patch.properties||{}}},void(c(e.id),g(!1),t(i),m("maven"===i.buildSystem?"pom.xml":"build.gradle.kts"),C(null),en(""),eo(`Applied preset: ${e.title}`))},children:[(0,r.jsx)("strong",{children:e.title}),(0,r.jsx)("span",{children:e.description})]},e.id))})]}),(0,r.jsxs)("div",{className:"splitLayout_oMWt",children:[(0,r.jsxs)("section",{className:"configPane_G6tF","aria-label":"Project configuration",children:[(0,r.jsxs)("fieldset",{className:z,children:[(0,r.jsx)("legend",{children:"1. Stack, Build System & Toolchain"}),(0,r.jsxs)("div",{className:"fieldRow_KeVX",children:[(0,r.jsxs)("div",{className:W,role:"radiogroup","aria-label":"Test runner",children:[(0,r.jsx)("span",{className:J,children:"Test Runner"}),(0,r.jsx)("div",{className:q,children:er.map(a=>(0,r.jsxs)("label",{className:`${K} ${e.runner===a.id?Z:""}`,children:[(0,r.jsx)("input",{type:"radio",name:"runner",value:a.id,checked:e.runner===a.id,onChange:()=>{var e;return e=a.id,void(c(""),t(t=>({...t,runner:e,artifactId:h?t.artifactId:T(e,t.surfaces[0]||"web")})))}}),(0,r.jsx)("span",{children:a.label})]},a.id))})]}),(0,r.jsxs)("div",{className:W,role:"radiogroup","aria-label":"Build system",children:[(0,r.jsx)("span",{className:J,children:"Build System"}),(0,r.jsx)("div",{className:q,children:es.map(a=>(0,r.jsxs)("label",{className:`${K} ${e.buildSystem===a.id?Z:""}`,children:[(0,r.jsx)("input",{type:"radio",name:"buildSystem",value:a.id,checked:e.buildSystem===a.id,onChange:()=>{var e;return e=a.id,void(c(""),t(t=>({...t,buildSystem:e})),m("maven"===e?"pom.xml":"build.gradle.kts"))}}),(0,r.jsx)("span",{children:a.label})]},a.id))})]})]}),(0,r.jsxs)("div",{className:B,children:[(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"SHAFT Release"}),(0,r.jsx)("select",{value:e.shaftVersion,onChange:e=>t(t=>({...t,shaftVersion:e.target.value})),children:U.map(e=>(0,r.jsx)("option",{value:e,children:e},e))})]}),(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Java Toolchain"}),(0,r.jsx)("select",{value:e.javaVersion,onChange:e=>t(t=>({...t,javaVersion:e.target.value})),children:x.map(e=>(0,r.jsxs)("option",{value:e,children:["JDK ",e]},e))})]}),(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Starter Examples"}),(0,r.jsxs)("select",{value:e.exampleLevel,onChange:e=>t(t=>({...t,exampleLevel:e.target.value})),children:[(0,r.jsx)("option",{value:"rich",children:"Rich assertions"}),(0,r.jsx)("option",{value:"minimal",children:"Minimal skeleton"})]})]})]}),(0,r.jsxs)("label",{className:X,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.includeWrapper,onChange:e=>t(t=>({...t,includeWrapper:e.target.checked}))}),(0,r.jsxs)("span",{children:["Include ","maven"===e.buildSystem?"Maven Wrapper (mvnw)":"Gradle Wrapper (gradlew)"]})]})]}),(0,r.jsxs)("fieldset",{className:z,children:[(0,r.jsx)("legend",{children:"2. Test Surfaces (Multi-Select)"}),(0,r.jsx)("div",{className:"surfaceGrid_zDtu",children:j.map(a=>{let s=e.surfaces.includes(a.id),i=s&&1===e.surfaces.length;return(0,r.jsxs)("label",{className:`checkCard_zzPs ${s?Z:""}`,children:[(0,r.jsx)("input",{type:"checkbox",checked:s,disabled:i,onChange:e=>{var r,s;return r=a.id,s=e.target.checked,void(c(""),t(e=>{let t=s?Array.from(new Set([...e.surfaces,r])):e.surfaces.filter(e=>e!==r),a=t.length?t:[r];return{...e,surfaces:a,artifactId:h?e.artifactId:T(e.runner,a[0])}}))}}),(0,r.jsxs)("div",{children:[(0,r.jsx)("strong",{children:a.label}),(0,r.jsx)("small",{children:a.summary})]})]},a.id)})})]}),(0,r.jsxs)("fieldset",{className:z,children:[(0,r.jsx)("legend",{children:"3. Project Coordinates & Package"}),(0,r.jsxs)("div",{className:"twoCol_XTgS",children:[(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Group ID"}),(0,r.jsx)("input",{value:e.groupId,"aria-invalid":!!em.groupId,onChange:e=>t(t=>({...t,groupId:e.target.value}))}),em.groupId?(0,r.jsx)("small",{className:Q,children:em.groupId}):null]}),(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Artifact ID"}),(0,r.jsx)("input",{value:e.artifactId,"aria-invalid":!!em.artifactId,onChange:e=>{g(!0),t(t=>({...t,artifactId:e.target.value}))}}),em.artifactId?(0,r.jsx)("small",{className:Q,children:em.artifactId}):null]}),(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Project Version"}),(0,r.jsx)("input",{value:e.version,"aria-invalid":!!em.version,onChange:e=>t(t=>({...t,version:e.target.value}))}),em.version?(0,r.jsx)("small",{className:Q,children:em.version}):null]}),(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Base Java Package"}),(0,r.jsx)("input",{value:e.basePackage,"aria-invalid":!!em.basePackage,onChange:e=>t(t=>({...t,basePackage:e.target.value}))}),em.basePackage?(0,r.jsx)("small",{className:Q,children:em.basePackage}):null]})]})]}),(0,r.jsxs)("fieldset",{className:z,children:[(0,r.jsx)("legend",{children:"4. Modular SHAFT Capabilities"}),(0,r.jsx)("div",{className:"moduleGrid_komx",children:S.map(a=>{let s="shaft-visual"===a.artifactId&&(e.surfaces.includes("web")||e.surfaces.includes("visual"))||"shaft-sikulix"===a.artifactId&&e.surfaces.includes("desktop"),i=s||ev.includes(a.artifactId);return(0,r.jsxs)("div",{className:`moduleOption_blL7 ${i?Z:""}`,children:[(0,r.jsx)("input",{id:`module-${a.artifactId}`,type:"checkbox",checked:i,disabled:s,onChange:e=>{var r,s;return r=a.artifactId,s=e.target.checked,void(c(""),t(e=>({...e,modules:s?Array.from(new Set([...e.modules,r])):e.modules.filter(e=>e!==r)})))}}),(0,r.jsxs)("div",{children:[(0,r.jsx)("label",{htmlFor:`module-${a.artifactId}`,children:a.title}),(0,r.jsxs)("p",{children:[a.description," ",(0,r.jsx)(n.A,{to:a.href,children:"Docs"})]})]})]},a.artifactId)})})]}),(0,r.jsxs)("fieldset",{className:z,children:[(0,r.jsx)("legend",{children:"5. Runtime Properties & Reporting"}),(0,r.jsxs)("div",{className:B,children:[(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Target Browser"}),(0,r.jsxs)("select",{value:e.properties.targetBrowser,onChange:e=>ex("targetBrowser",e.target.value),children:[(0,r.jsx)("option",{value:"chrome",children:"Chrome"}),(0,r.jsx)("option",{value:"firefox",children:"Firefox"}),(0,r.jsx)("option",{value:"edge",children:"Edge"}),(0,r.jsx)("option",{value:"safari",children:"Safari"})]})]}),(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Parallel Mode"}),(0,r.jsxs)("select",{value:e.properties.parallelMode,disabled:"testng"!==e.runner,onChange:e=>ex("parallelMode",e.target.value),children:[(0,r.jsx)("option",{value:"NONE",children:"NONE"}),(0,r.jsx)("option",{value:"METHODS",children:"METHODS"}),(0,r.jsx)("option",{value:"CLASSES",children:"CLASSES"}),(0,r.jsx)("option",{value:"TESTS",children:"TESTS"})]})]}),(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Retry Attempts"}),(0,r.jsx)("input",{type:"number",min:0,max:5,value:e.properties.retryCount,onChange:e=>ex("retryCount",Number(e.target.value)||0)})]})]}),(0,r.jsxs)("div",{className:B,children:[(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Execution Address"}),(0,r.jsxs)("select",{value:e.properties.executionAddress,onChange:e=>{let a=e.target.value;t(e=>({...e,includeDockerGrid:"dockerized"===a,properties:{...e.properties,executionAddress:a}}))},children:[(0,r.jsx)("option",{value:"local",children:"local"}),(0,r.jsx)("option",{value:"dockerized",children:"dockerized"}),(0,r.jsx)("option",{value:"browserstack",children:"browserstack"})]})]}),(0,r.jsxs)("label",{className:Y,children:[(0,r.jsx)("span",{children:"Base URL"}),(0,r.jsx)("input",{value:e.properties.baseUrl,onChange:e=>ex("baseUrl",e.target.value)})]})]}),(0,r.jsxs)("div",{className:q,children:[(0,r.jsxs)("label",{className:X,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.properties.headless,onChange:e=>ex("headless",e.target.checked)}),(0,r.jsx)("span",{children:"Headless"})]}),(0,r.jsxs)("label",{className:X,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.properties.allureReport,onChange:e=>ex("allureReport",e.target.checked)}),(0,r.jsx)("span",{children:"Allure 3 report"})]}),(0,r.jsxs)("label",{className:X,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.properties.shaftDashboard,onChange:e=>ex("shaftDashboard",e.target.checked)}),(0,r.jsx)("span",{children:"SHAFT Dashboard"})]})]})]}),(0,r.jsxs)("fieldset",{className:z,children:[(0,r.jsx)("legend",{children:"6. CI/CD, Container Grid & Hygiene"}),(0,r.jsx)("div",{className:q,children:ea.map(a=>(0,r.jsxs)("label",{className:X,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.ciProviders.includes(a.id),onChange:e=>{var r,s;return r=a.id,s=e.target.checked,void(c(""),t(e=>({...e,ciProviders:s?Array.from(new Set([...e.ciProviders,r])):e.ciProviders.filter(e=>e!==r)})))}}),(0,r.jsx)("span",{children:a.label})]},a.id))}),(0,r.jsxs)("div",{className:q,children:[(0,r.jsxs)("label",{className:X,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.includeDockerGrid,onChange:e=>{let a=e.target.checked;t(e=>({...e,includeDockerGrid:a,properties:{...e.properties,executionAddress:a?"local"===e.properties.executionAddress?"dockerized":e.properties.executionAddress:"dockerized"===e.properties.executionAddress?"local":e.properties.executionAddress}}))}}),(0,r.jsx)("span",{children:"Docker Selenium Grid 4 (docker-compose.yml)"})]}),(0,r.jsxs)("label",{className:X,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.includeDependabot,onChange:e=>t(t=>({...t,includeDependabot:e.target.checked}))}),(0,r.jsx)("span",{children:"Grouped weekly Dependabot"})]})]})]})]}),(0,r.jsx)("aside",{className:"previewPane_hxFN","aria-label":"Live project preview and download",children:(0,r.jsxs)("div",{className:"previewCard_CZfL",children:[(0,r.jsxs)("div",{className:"previewHeader_jXbt",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("h2",{className:V,children:"Live File Preview"}),(0,r.jsxs)("span",{className:"muted_ei5s",children:[ef.length," files \xb7 ","maven"===e.buildSystem?"Maven":"Gradle"," \xb7 JDK ",e.javaVersion]})]}),(0,r.jsxs)("div",{className:"previewActions_Gc0I",children:[(0,r.jsx)("button",{type:"button",className:ee,onClick:ej,disabled:f||eh,children:f?"Generating...":"Download ZIP"}),(0,r.jsx)("button",{type:"button",className:et,onClick:()=>eS("Shareable URL","u">typeof window?window.location.href:""),children:"Share Link"}),(0,r.jsx)("button",{type:"button",className:et,onClick:()=>{let t;return eS("CLI quickstart",(t="maven"===e.buildSystem?"mvn -B test":"./gradlew test",[`# Unzip ${e.artifactId}.zip and verify locally (JDK ${e.javaVersion}):`,`unzip ${e.artifactId}.zip && cd ${e.artifactId}`,t].join("\n")))},children:"Copy CLI"}),(0,r.jsx)("button",{type:"button",className:et,onClick:function(){t(y(u)),c(""),g(!1),m("pom.xml"),C(null),en(""),eo("Reset configuration to defaults.")},children:"Reset"})]})]}),el?(0,r.jsx)("p",{className:"statusBanner_IWq2",role:"status","aria-live":"polite",children:el}):null,ei?(0,r.jsxs)("section",{className:"errorMessage_sP3z",role:"alert",ref:eu,tabIndex:-1,children:[(0,r.jsx)("h3",{children:"We could not generate your project"}),(0,r.jsx)("p",{children:ei}),(0,r.jsx)("button",{type:"button",className:ee,onClick:ej,children:"Retry"})]}):null,null!==w?(0,r.jsxs)("section",{className:"successBanner_g7ru","aria-live":"polite",ref:eu,tabIndex:-1,children:[(0,r.jsx)("strong",{children:"Project Generated Successfully"})," (",w," files in"," ",(0,r.jsxs)("code",{children:[e.artifactId,".zip"]}),")"]}):null,(0,r.jsxs)("div",{className:"previewSplit_CQt9",children:[(0,r.jsx)("nav",{className:"fileTree_I_ma","aria-label":"Generated project files",children:ef.map(e=>(0,r.jsx)("button",{type:"button",className:`fileTreeItem_mzL_ ${eb===e?"fileTreeActive_bdzT":""}`,onClick:()=>m(e),children:e},e))}),(0,r.jsxs)("div",{className:"codePreviewBox_Px0f",children:[(0,r.jsxs)("div",{className:"codePreviewBar_HTH1",children:[(0,r.jsx)("code",{children:eb}),(0,r.jsx)("button",{type:"button",className:"copyFileBtn_VRKp",onClick:()=>eS(eb,eg[eb]||""),children:"Copy file"})]}),(0,r.jsx)("pre",{className:"codePre_nhPc",tabIndex:0,role:"region","aria-label":`Code preview for ${eb}`,children:(0,r.jsx)("code",{children:eg[eb]||""})})]})]})]})})]})]})}),f&&(0,r.jsx)("div",{className:"generationOverlay_Xotw",role:"status","aria-live":"polite","aria-label":"Generating project",children:(0,r.jsxs)("div",{className:"generationContent_q_IN",children:[(0,r.jsx)("strong",{children:"Generating your project"}),(0,r.jsx)("span",{children:"Bundling offline ZIP archive..."})]})})]})}},28552(e){e.exports=JSON.parse('{"engineVersion":"10.1.20270102","javaVersion":"25","mavenVersion":"3.9"}')}}]);