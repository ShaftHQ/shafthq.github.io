"use strict";(self.webpackChunkshaft_user_guide=self.webpackChunkshaft_user_guide||[]).push([["1636"],{65853(e,a,t){t.r(a),t.d(a,{default:()=>es});var r=t(74848),s=t(96540),i=t(53572),n=t(95310),l=t(66497),o=t(15571),c=t(71710),d=t.n(c),u=t(28552);function p(e){return String(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;")}function m(e){let a=String(e).replace(/\r?\n/g," ").trim().replaceAll("\\","\\\\").replaceAll('"','\\"');return`"${a}"`}function h(e){return String(e).replaceAll("\\","\\\\").replaceAll('"','\\"').replaceAll("$","\\$")}function g(e){return String(e).replaceAll("\\","\\\\").replace(/\r?\n|\r/g," ").trim()}let f=new Set(["shaft-capture","shaft-doctor","shaft-heal","shaft-ai","shaft-mcp","shaft-browserstack","shaft-visual","shaft-video","shaft-sikulix"]),b="10.4.20261217",v=[b,"10.4.20261209","10.3.20260915"],x=["25","21"],j=[{id:"web",label:"Web",summary:"Selenium BiDi & Playwright browser automation"},{id:"api",label:"API",summary:"REST, GraphQL, SSE & OpenAPI contract validation"},{id:"mobile-android",label:"Mobile (Android)",summary:"Appium 11 UiAutomator2 native & hybrid flows"},{id:"mobile-ios",label:"Mobile (iOS)",summary:"Appium 11 XCUITest simulator & device flows"},{id:"desktop",label:"Desktop",summary:"Image-based desktop automation via SikuliX"},{id:"database",label:"Database",summary:"JDBC queries & ResultSet assertions"},{id:"accessibility",label:"Accessibility",summary:"WCAG / axe-core automated page checks"},{id:"performance",label:"Performance (Lighthouse)",summary:"Lighthouse performance & core web vitals"},{id:"visual",label:"Visual Regression",summary:"Reference screenshot & AI visual checks"}],S=[{artifactId:"shaft-capture",title:"SHAFT Capture",description:"Managed browser recording and deterministic test generation.",href:"/shaft/agentic/capture"},{artifactId:"shaft-doctor",title:"SHAFT Doctor",description:"Offline evidence collection, diagnosis, and reviewed repair inputs.",href:"/shaft/agentic/doctor"},{artifactId:"shaft-ai",title:"SHAFT AI",description:"Direct OpenAI, Anthropic, Gemini, GitHub Models, and Ollama provider adapters.",href:"/shaft/agentic/providers"},{artifactId:"shaft-heal",title:"SHAFT Heal",description:"Deterministic web locator recovery with local history and reports.",href:"/shaft/agentic/heal"},{artifactId:"shaft-mcp",title:"SHAFT MCP",description:"Executable MCP server plus Capture and Doctor CLI.",href:"/shaft/agentic/mcp"},{artifactId:"shaft-dashboard",title:"SHAFT Dashboard",description:"Local execution dashboard schedules (.shaft-dashboard/schedules.json).",href:"/shaft/agentic/cli"},{artifactId:"shaft-browserstack",title:"BrowserStack SDK",description:"BrowserStack Java SDK interception and YAML orchestration.",href:"/shaft/integrations/browserstack"},{artifactId:"shaft-video",title:"Desktop video",description:"Local non-headless desktop recording provider.",href:"/shaft/integrations/desktop-and-video#video-recording"},{artifactId:"shaft-visual",title:"Visual testing",description:"Reference-image assertions and image-based touch lookup.",href:"/shaft/integrations/visual"},{artifactId:"shaft-sikulix",title:"SikuliX desktop",description:"Image-based Windows desktop automation through SikuliX.",href:"/shaft/integrations/desktop-and-video#sikulix"}];function y(e={engineVersion:b,javaVersion:"25"}){return{runner:"testng",buildSystem:"maven",includeWrapper:!0,surfaces:["web"],javaVersion:e.javaVersion||"25",shaftVersion:e.engineVersion||b,groupId:"io.github.example",artifactId:"shaft-web-testng",version:"1.0.0",basePackage:"com.example.tests",exampleLevel:"rich",modules:["shaft-visual"],ciProviders:["github"],includeDockerGrid:!1,includeDependabot:!0,properties:{targetBrowser:"chrome",headless:!0,executionAddress:"local",baseUrl:"https://docs.automatest.org/",parallelMode:"NONE",threadCount:1,retryCount:0,allureReport:!0,shaftDashboard:!0}}}let w=new Set(["abstract","assert","boolean","break","byte","case","catch","char","class","const","continue","default","do","double","else","enum","extends","final","finally","float","for","goto","if","implements","import","instanceof","int","interface","long","native","new","package","private","protected","public","return","short","static","strictfp","super","switch","synchronized","this","throw","throws","transient","try","void","volatile","while","_","true","false","null"]);function k(e){let a=String(e).trim();return a?/^[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_-]*)*$/.test(a)?null:"Use dot-separated Maven coordinates (e.g. com.acme.qa).":"Group ID is required."}function A(e){let a=String(e).trim();return a?/^[a-z0-9][a-z0-9._-]{1,63}$/.test(a)?null:"Use lowercase letters, digits, hyphens, or dots (2-64 chars).":"Artifact ID is required."}function I(e){let a=String(e).trim();return a?/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(a)?null:"Use a valid Maven/Gradle version (e.g. 1.0.0 or 1.0.0-SNAPSHOT).":"Version is required."}function N(e){let a=String(e).trim();return a?a.split(".").some(e=>!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(e)||w.has(e))?"Use valid Java package segments without keywords (e.g. com.example.tests).":null:"Base package name is required."}function T(e,a){return`shaft-${String(a).toLowerCase()}-${String(e).toLowerCase()}`}function $(e,a){let t=Array.isArray(a)?a:[a],r=[];return(t.includes("web")||t.includes("visual"))&&r.push("shaft-visual"),t.includes("desktop")&&r.push("shaft-sikulix"),Array.from(new Set([...e,...r]))}function C(e){let a=new Set(e.modules.filter(e=>f.has(e)));return e.surfaces.includes("visual")&&a.add("shaft-visual"),e.surfaces.includes("desktop")&&a.add("shaft-sikulix"),["shaft-engine",...Array.from(a).sort()]}let P=new Set(["testng","junit","cucumber"]),_=new Set(["maven","gradle"]),D=new Set(j.map(e=>e.id)),R=new Set(S.map(e=>e.artifactId)),G=new Set(["github","gitlab","azure","jenkins"]),E=new Set(["chrome","firefox","edge","safari"]),L=new Set(["minimal","rich"]),M=new Set(["local","dockerized","browserstack"]),O=new Set(["NONE","METHODS","CLASSES","TESTS"]),H=Array.from(new Set([u.engineVersion||b,...v])),F=[{id:"web-api-testng",title:"Modern Web + API (TestNG)",description:"Maven + Java 25 starter with Web, API & GitHub Actions",patch:{runner:"testng",buildSystem:"maven",surfaces:["web","api"],modules:["shaft-visual"],ciProviders:["github"]}},{id:"mobile-studio",title:"Android & iOS Studio",description:"Cross-platform Appium 11 starter for mobile teams",patch:{runner:"testng",buildSystem:"maven",surfaces:["mobile-android","mobile-ios"],modules:[],ciProviders:["github"]}},{id:"agentic-ai",title:"Agentic AI Self-Healing",description:"shaft-mcp + shaft-ai + shaft-heal + shaft-capture + shaft-doctor",patch:{runner:"testng",buildSystem:"maven",surfaces:["web","api"],modules:["shaft-mcp","shaft-ai","shaft-heal","shaft-capture","shaft-doctor","shaft-dashboard"],ciProviders:["github"]}},{id:"cucumber-bdd",title:"Lean Cucumber BDD",description:"Gherkin feature files + step definitions on TestNG",patch:{runner:"cucumber",buildSystem:"maven",surfaces:["web"],modules:["shaft-visual"],ciProviders:["github"]}},{id:"full-stack-gradle",title:"Full-Stack Gradle Kotlin DSL",description:"JUnit 5 + Gradle Kotlin DSL for Web, API, Accessibility & Visual",patch:{runner:"junit",buildSystem:"gradle",surfaces:["web","api","accessibility","visual"],modules:["shaft-visual"],ciProviders:["github","gitlab"]}}],U="sectionTitle_b6l7",V="card_Brq9",B="threeCol_kySL",z="radioGroup_Cc3r",W="fieldLabel_PB5I",q="pillRow_PQPL",J="pillOption_QIKZ",K="checkboxLine_eJkx",X="selected_IVgO",Z="inputGroup_m1Hg",Y="fieldError_raw1",Q="primaryButton_Td8a",ee="secondaryButton_pdNl",ea=[{id:"github",label:"GitHub Actions"},{id:"gitlab",label:"GitLab CI"},{id:"azure",label:"Azure Pipelines"},{id:"jenkins",label:"Jenkins"}],et=[{id:"testng",label:"TestNG"},{id:"junit",label:"JUnit 5"},{id:"cucumber",label:"Cucumber BDD"}],er=[{id:"maven",label:"Maven"},{id:"gradle",label:"Gradle (Kotlin DSL)"}];function es(){let[e,a]=(0,s.useState)(()=>y(u)),[t,c]=(0,s.useState)(""),[f,b]=(0,s.useState)("pom.xml"),[w,es]=(0,s.useState)(!1),[ei,en]=(0,s.useState)(!1),[el,eo]=(0,s.useState)(null),[ec,ed]=(0,s.useState)(""),[eu,ep]=(0,s.useState)(""),[em,eh]=(0,s.useState)(!1),eg=(0,s.useRef)(null),ef=(0,l.Ay)("/img/shaft.svg");(0,s.useEffect)(()=>{if("u">typeof window){if(window.location.search){let e=function(e,a=y(u)){return function(e,a=y()){let t,r=new URLSearchParams(e.startsWith("?")?e.slice(1):e),s=r.get("runner"),i=r.get("build"),n=r.get("surfaces"),l=r.get("modules"),o=r.get("ci"),c=r.get("browser"),d=r.get("example"),u=r.get("exec"),p=r.get("parallel"),m=r.get("threads"),h=r.get("retry"),g=r.get("baseUrl"),f=n?n.split(",").filter(e=>D.has(e)):a.surfaces,b=null!==l?l?l.split(",").filter(e=>R.has(e)):[]:a.modules,j=null!==o?o?o.split(",").filter(e=>G.has(e)):[]:a.ciProviders,S=r.get("groupId")?.trim(),w=r.get("artifactId")?.trim(),T=r.get("version")?.trim(),$=r.get("package")?.trim(),C=null!==m?Number.parseInt(m,10):NaN,H=null!==h?Number.parseInt(h,10):NaN;return{...a,runner:s&&P.has(s)?s:a.runner,buildSystem:i&&_.has(i)?i:a.buildSystem,includeWrapper:r.has("wrapper")?"0"!==r.get("wrapper"):a.includeWrapper,surfaces:f.length?f:a.surfaces,javaVersion:x.includes(r.get("java")||"")?r.get("java"):a.javaVersion,shaftVersion:v.includes(r.get("shaft")||"")?r.get("shaft"):a.shaftVersion,groupId:S&&!k(S)?S:a.groupId,artifactId:w&&!A(w)?w:a.artifactId,version:T&&!I(T)?T:a.version,basePackage:$&&!N($)?$:a.basePackage,exampleLevel:d&&L.has(d)?d:a.exampleLevel,modules:b,ciProviders:j,includeDockerGrid:"1"===r.get("grid")||a.includeDockerGrid,includeDependabot:"0"!==r.get("dependabot")&&a.includeDependabot,properties:{...a.properties,targetBrowser:c&&E.has(c)?c:a.properties.targetBrowser,headless:r.has("headless")?"0"!==r.get("headless"):a.properties.headless,executionAddress:(t="dockerGrid"===u?"dockerized":u)&&M.has(t)?t:a.properties.executionAddress,baseUrl:null!==g?g.replace(/\r?\n|\r/g," ").trim():a.properties.baseUrl,parallelMode:p&&O.has(p)?p:a.properties.parallelMode,threadCount:Number.isInteger(C)?Math.max(1,Math.min(16,C)):a.properties.threadCount,retryCount:Number.isInteger(H)?Math.max(0,Math.min(5,H)):a.properties.retryCount,allureReport:r.has("allure")?"0"!==r.get("allure"):a.properties.allureReport,shaftDashboard:r.has("dashboard")?"0"!==r.get("dashboard"):a.properties.shaftDashboard}}}(e,a)}(window.location.search,y(u));a(e),b("maven"===e.buildSystem?"pom.xml":"build.gradle.kts")}eh(!0)}},[]),(0,s.useEffect)(()=>{let a;if(!em||"u"<typeof window)return;let t=((a=new URLSearchParams).set("runner",e.runner),a.set("build",e.buildSystem),a.set("wrapper",e.includeWrapper?"1":"0"),a.set("surfaces",e.surfaces.join(",")),a.set("java",e.javaVersion),a.set("shaft",e.shaftVersion),a.set("groupId",e.groupId.trim()),a.set("artifactId",e.artifactId.trim()),a.set("version",e.version.trim()),a.set("package",e.basePackage.trim()),a.set("example",e.exampleLevel||"rich"),a.set("modules",e.modules.join(",")),a.set("ci",e.ciProviders.join(",")),a.set("browser",e.properties.targetBrowser),a.set("headless",e.properties.headless?"1":"0"),a.set("exec",e.properties.executionAddress||"local"),a.set("baseUrl",e.properties.baseUrl||""),a.set("parallel",e.properties.parallelMode||"NONE"),a.set("threads",String(Math.max(1,Math.min(16,Number(e.properties.threadCount)||1)))),a.set("retry",String(Math.max(0,Math.min(5,Number(e.properties.retryCount)||0)))),a.set("allure",e.properties.allureReport?"1":"0"),a.set("dashboard",e.properties.shaftDashboard?"1":"0"),e.includeDockerGrid&&a.set("grid","1"),e.includeDependabot||a.set("dependabot","0"),`?${a.toString()}`),r=`${window.location.pathname}${t}${window.location.hash}`;window.history.replaceState(null,"",r)},[e,em]);let eb=(0,s.useMemo)(()=>({groupId:k(e.groupId),artifactId:A(e.artifactId),version:I(e.version),basePackage:N(e.basePackage)}),[e.groupId,e.artifactId,e.version,e.basePackage]),ev=!!(eb.groupId||eb.artifactId||eb.version||eb.basePackage),ex=(0,s.useMemo)(()=>(function(e){let a,t,r,s,i,n,l,o,c,d,u=e.surfaces.length?e.surfaces:["web"],f={...e,surfaces:u,modules:$(e.modules,u)},b={};if("maven"===f.buildSystem){let e,a;b["pom.xml"]=(e=C(f).map(e=>`        <dependency>
            <groupId>io.github.shafthq</groupId>
            <artifactId>${p(e)}</artifactId>
        </dependency>`).join("\n"),a="testng"===f.runner||"cucumber"===f.runner?`                <configuration>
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

    <groupId>${p(f.groupId.trim())}</groupId>
    <artifactId>${p(f.artifactId.trim())}</artifactId>
    <version>${p(f.version.trim())}</version>

    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <maven.compiler.release>${p(f.javaVersion)}</maven.compiler.release>
        <shaft.version>${p(f.shaftVersion)}</shaft.version>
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
                <version>3.5.3</version>
${a}
            </plugin>
        </plugins>
    </build>
</project>
`),f.includeWrapper&&Object.assign(b,{".mvn/wrapper/maven-wrapper.properties":"wrapperVersion=3.3.2\ndistributionType=only-script\ndistributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.16/apache-maven-3.9.16-bin.zip\n",mvnw:`#!/bin/sh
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
`})}else{let e,a;b["build.gradle.kts"]=(e=C(f).map(e=>`    testImplementation("io.github.shafthq:${h(e)}")`).join("\n"),a="testng"===f.runner||"cucumber"===f.runner?`tasks.test {
    useTestNG {
        suites("src/test/resources/testng.xml")
    }
}`:`tasks.test {
    useJUnitPlatform()
}`,`plugins {
    java
}

group = "${h(f.groupId.trim())}"
version = "${h(f.version.trim())}"

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(${Number(f.javaVersion)||25}))
    }
}

repositories {
    mavenCentral()
}

dependencies {
    testImplementation(platform("io.github.shafthq:shaft-bom:${h(f.shaftVersion)}"))
${e}
}

${a}
`),b["settings.gradle.kts"]=`rootProject.name = "${h(f.artifactId.trim())}"
`,f.includeWrapper&&Object.assign(b,{"gradle/wrapper/gradle-wrapper.properties":"distributionBase=GRADLE_USER_HOME\ndistributionPath=wrapper/dists\ndistributionUrl=https\\://services.gradle.org/distributions/gradle-9.9.4-bin.zip\nnetworkTimeout=10000\nvalidateDistributionUrl=true\nzipStoreBase=GRADLE_USER_HOME\nzipStorePath=wrapper/dists\n",gradlew:`#!/bin/sh
set -eu
if command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
fi
echo "Gradle Wrapper bootstrap: install Gradle 8.14+ or run gradle wrapper" >&2
exit 1
`,"gradlew.bat":`@echo off
where gradle >nul 2>&1 && (gradle %* & exit /b %ERRORLEVEL%)
echo Gradle Wrapper bootstrap: install Gradle 8.14+ >&2
exit /b 1
`})}return("testng"===f.runner||"cucumber"===f.runner)&&(b["src/test/resources/testng.xml"]=(a=p(f.basePackage.trim()),`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE suite SYSTEM "https://testng.org/testng-1.0.dtd">
<suite name="${p(f.artifactId.trim())} Suite">
    <test name="SHAFT Starter Tests">
        <packages>
            <package name="${a}.*"/>
        </packages>
    </test>
</suite>
`)),Object.assign(b,function(e){let a={},t=e.basePackage.trim(),r=t.replaceAll(".","/");if("cucumber"===e.runner)return a["src/test/resources/features/Smoke.feature"]=`Feature: SHAFT Starter Smoke Suite

  Scenario: Verify portal navigation
    Given I open "${String(e.properties.baseUrl||"https://docs.automatest.org/").replace(/\r?\n/g," ").trim().replaceAll("\\","\\\\").replaceAll('"','\\"')}"
    Then the page title should contain "Automatest"
`,a[`src/test/java/${r}/steps/SmokeSteps.java`]=`package ${t}.steps;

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
`,a[`src/test/java/${r}/CucumberRunnerTest.java`]=`package ${t};

import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;
import org.testng.annotations.Listeners;

@Listeners({com.shaft.listeners.TestNGListener.class})
@CucumberOptions(
    features = "src/test/resources/features",
    glue = "${t}.steps"
)
public class CucumberRunnerTest extends AbstractTestNGCucumberTests {
}
`,a;for(let s of e.surfaces){let{className:i,code:n}=function(e,a,t,r){let s="testng"===a?"@org.testng.annotations.Test":"@org.junit.jupiter.api.Test",i=String(r||"https://docs.automatest.org/").replaceAll("\\","\\\\").replaceAll('"','\\"').replaceAll("\r","\\r").replaceAll("\n","\\n").replaceAll("	","\\t");switch(e){case"web":return{className:"WebSmokeTest",code:`${s}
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
        api.verifyThatResponse().extractedJsonValue("id").isEqualTo("1").perform();${"rich"===t?"\n        api.verifyThatResponse().time().isLessThan(5000).perform();":""}
    }`};case"mobile-android":return{className:"AndroidMobileTest",code:`${s}
    public void androidCapabilitiesTemplate() {
        SHAFT.Properties.platform.set().targetPlatform("ANDROID");
        SHAFT.Validations.assertThat().object(SHAFT.Properties.platform.targetPlatform()).isEqualTo("ANDROID").perform();
    }`};case"mobile-ios":return{className:"IosMobileTest",code:`${s}
    public void iosCapabilitiesTemplate() {
        SHAFT.Properties.platform.set().targetPlatform("IOS");
        SHAFT.Validations.assertThat().object(SHAFT.Properties.platform.targetPlatform()).isEqualTo("IOS").perform();
    }`};case"desktop":return{className:"DesktopSikuliTest",code:`${s}
    public void desktopScreenReady() {
        SHAFT.Validations.assertThat().object("sikulix-ready").contains("sikulix").perform();
    }`};case"database":return{className:"DatabaseQueryTest",code:`${s}
    public void databaseFacadeReady() {
        SHAFT.Validations.assertThat().object(SHAFT.DB.class.getSimpleName()).isEqualTo("DB").perform();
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
    }`}}}(s,e.runner,e.exampleLevel,e.properties.baseUrl);a[`src/test/java/${r}/${i}.java`]=`package ${t};

import com.shaft.driver.SHAFT;

public class ${i} {
    ${n}
}
`}return a}(f)),Object.assign(b,(t={},r=f.properties,s=["# Generated by SHAFT Project Generator (https://docs.automatest.org/project-generator)","# Place under src/main/resources/properties/","","# Platform & Web",`executionAddress=${g(r.executionAddress)}`,`targetBrowserName=${g(r.targetBrowser)}`,`headlessExecution=${r.headless?"true":"false"}`,`baseURL=${g(r.baseUrl)}`,"","# Flags & Retries",`retryMaximumNumberOfAttempts=${Math.max(0,Math.min(5,Number(r.retryCount)||0))}`,"","# Reporting & Allure 3",`allure.generateReport=${r.allureReport?"true":"false"}`,"allure.automaticallyOpen=false",`shaft.locatorHealth.attachDashboard=${r.shaftDashboard?"true":"false"}`],f.surfaces.includes("mobile-android")?s.push("","# Mobile (Android)","platformName=Android","mobile_automationName=UiAutomator2"):f.surfaces.includes("mobile-ios")&&s.push("","# Mobile (iOS)","platformName=iOS","mobile_automationName=XCUITest"),t["src/main/resources/properties/custom.properties"]=`${s.join("\n")}
`,"testng"===f.runner&&(t["src/main/resources/properties/TestNG.properties"]=`# TestNG parallel execution preset
setParallel=${g(r.parallelMode)}
setThreadCount=${Math.max(1,Math.min(16,Number(r.threadCount)||1))}
`),"cucumber"===f.runner&&(t["src/main/resources/properties/cucumber.properties"]=`# Cucumber glue & feature paths
cucumber.glue=${g(f.basePackage.trim())}.steps
cucumber.features=src/test/resources/features
`),t)),Object.assign(b,function(e){let a={};if(e.modules.includes("shaft-ai")||e.modules.includes("shaft-browserstack")||e.modules.includes("shaft-mcp")){let t=["# Copy to .env (never commit real secrets)"];e.modules.includes("shaft-ai")&&t.push("OPENAI_API_KEY=","ANTHROPIC_API_KEY=","GEMINI_API_KEY="),e.modules.includes("shaft-browserstack")&&t.push("BROWSERSTACK_USERNAME=","BROWSERSTACK_ACCESS_KEY="),a[".env.example"]=`${t.join("\n")}
`}return e.modules.includes("shaft-mcp")&&(a["mcp.json"]=`${JSON.stringify({mcpServers:{shaft:{command:"shaft-mcp",args:["--stdio"]}}},null,2)}
`),(e.properties.shaftDashboard||e.modules.includes("shaft-dashboard"))&&(a[".shaft-dashboard/schedules.json"]=`${JSON.stringify({schedules:[{id:"smoke",command:"maven"===e.buildSystem?"mvn test":"./gradlew test",cron:"0 6 * * 1-5"}]},null,2)}
`),a}(f)),Object.assign(b,(i={},n=Number(f.javaVersion)||25,l="maven"===f.buildSystem?"mvn -B test":"./gradlew test",o="maven"===f.buildSystem?"maven":"gradle",c=f.surfaces.includes("mobile-android")||f.surfaces.includes("mobile-ios"),(d=f.ciProviders).includes("github")&&(i[".github/workflows/ci.yml"]=`name: ${m(`${f.artifactId.trim()} CI`)}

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
          java-version: ${m(String(n))}
          cache: ${m(o)}
      - name: Run SHAFT Suite
        run: ${l}${c?`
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
`),d.includes("gitlab")&&(i[".gitlab-ci.yml"]=`stages:
  - test

shaft_tests:
  stage: test
  image: eclipse-temurin:${n}-jdk
  script:
    - ${l}
  artifacts:
    when: always
    paths:
      - target/ExecutionSummaryReport*.html
      - target/allure-results
      - build/reports/tests
`),d.includes("azure")&&(i["azure-pipelines.yml"]=`trigger:
  - main
  - master

pool:
  vmImage: ubuntu-latest

steps:
  - task: JavaToolInstaller@0
    inputs:
      versionSpec: ${m(String(n))}
      jdkArchitectureOption: x64
      jdkSourceOption: PreInstalled
  - script: ${l}
    displayName: Run SHAFT tests
`),d.includes("jenkins")&&(i.Jenkinsfile=`pipeline {
    agent any
    stages {
        stage('Test') {
            steps {
                sh '${l}'
            }
        }
    }
    post {
        always {
            archiveArtifacts artifacts: 'target/ExecutionSummaryReport*.html,target/allure-results/**,build/reports/tests/**', allowEmptyArchive: true
        }
    }
}
`),i)),Object.assign(b,function(e){let a={},t="maven"===e.buildSystem?"mvn test":"./gradlew test";if(e.includeDockerGrid&&(a["docker-compose.yml"]=`services:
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
`),e.includeDependabot){let t="maven"===e.buildSystem?"maven":"gradle";a[".github/dependabot.yml"]=`version: 2
updates:
  - package-ecosystem: ${m(t)}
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
`}return a[".gitignore"]=`target/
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
`,a["README.md"]=`# ${e.artifactId.trim()}

Generated with [SHAFT Project Generator](https://docs.automatest.org/project-generator) for SHAFT Engine \`${e.shaftVersion}\` (JDK ${e.javaVersion}).

## Configuration
- **Build System:** ${"maven"===e.buildSystem?"Maven":"Gradle (Kotlin DSL)"}
- **Runner:** ${e.runner.toUpperCase()}
- **Surfaces:** ${e.surfaces.join(", ")}
- **Modules:** ${e.modules.length?e.modules.join(", "):"Core shaft-engine"}

## Run Locally
\`\`\`bash
${t}
\`\`\`

Open \`target/ExecutionSummaryReport.html\` or inspect \`target/allure-results/\` after execution.
`,a}(f)),Object.fromEntries(Object.entries(b).sort(([e],[a])=>e.localeCompare(a)))})(e),[e]),ej=(0,s.useMemo)(()=>Object.keys(ex),[ex]),eS=void 0!==ex[f]?f:ej[0]||"",ey=(0,s.useMemo)(()=>$(e.modules,e.surfaces),[e.modules,e.surfaces]);function ew(e,t){a(a=>({...a,properties:{...a.properties,[e]:t}}))}async function ek(){if(!ev){ed(""),eo(null),en(!0);try{let a=new("u">typeof window&&window.JSZip||d()),t=e.artifactId.trim(),r={};for(let[e,s]of Object.entries(ex)){let i=`${t}/${e}`,n="mvnw"===e||"gradlew"===e||e.endsWith(".sh");a.file(i,s,n?{unixPermissions:"100755"}:void 0),r[i]=s}"u">typeof window&&(window.__generatedFiles=r);let s=await a.generateAsync({type:"blob",platform:"UNIX"}),i=URL.createObjectURL(s),n=document.createElement("a");n.href=i,n.download=`${t}.zip`,document.body.appendChild(n),n.click(),n.remove(),window.setTimeout(()=>URL.revokeObjectURL(i),1e3),eo(Object.keys(ex).length),ep(`Generated ${t}.zip (${Object.keys(ex).length} files).`)}catch(e){ed(e instanceof Error?e.message:"Could not build ZIP archive.")}finally{en(!1)}}}async function eA(e,a){try{await navigator.clipboard.writeText(a),ep(`${e} copied to clipboard.`)}catch{ep(`Clipboard unavailable \u{2014} copy ${e} manually.`)}}return(0,s.useEffect)(()=>{(ec||null!==el)&&eg.current?.focus()},[ec,el]),(0,r.jsxs)(o.A,{title:"SHAFT Project Generator",description:"Offline-resilient multi-surface SHAFT Engine starter studio for Maven, Gradle Kotlin DSL, TestNG, JUnit 5, Cucumber, and Agentic AI.",children:[(0,r.jsx)(i.A,{children:(0,r.jsx)("title",{children:"SHAFT Project Generator | Automatest"})}),(0,r.jsx)("main",{className:"page_LZ3A",children:(0,r.jsxs)("div",{className:"studioShell_oAP_",inert:ei,children:[(0,r.jsxs)("header",{className:"header_Y0um",children:[(0,r.jsx)("img",{className:"logo__ETq",src:ef,alt:"SHAFT logo",width:56,height:56}),(0,r.jsxs)("div",{children:[(0,r.jsx)("h1",{children:"SHAFT Project Generator Studio"}),(0,r.jsxs)("p",{children:["Configure a zero-drift Java ",e.javaVersion," + SHAFT ",e.shaftVersion," starter project, inspect every generated file live, and download 100% offline."]})]})]}),(0,r.jsxs)("section",{className:"presetStrip_Utwa","aria-label":"Starter presets",children:[(0,r.jsx)("h2",{className:U,children:"Quickstart Presets"}),(0,r.jsx)("div",{className:"presetGrid_nmh9",children:F.map(e=>(0,r.jsxs)("button",{type:"button",className:`presetCard_De1g ${t===e.id?X:""}`,onClick:()=>{let t,r,s,i;return t=y(u),r=e.patch.surfaces??t.surfaces,s=e.patch.runner??t.runner,i={...t,...e.patch,surfaces:r,runner:s,artifactId:T(s,r[0]||"web"),properties:{...t.properties,...e.patch.properties||{}}},void(c(e.id),es(!1),a(i),b("maven"===i.buildSystem?"pom.xml":"build.gradle.kts"),eo(null),ed(""),ep(`Applied preset: ${e.title}`))},children:[(0,r.jsx)("strong",{children:e.title}),(0,r.jsx)("span",{children:e.description})]},e.id))})]}),(0,r.jsxs)("div",{className:"splitLayout_oMWt",children:[(0,r.jsxs)("section",{className:"configPane_G6tF","aria-label":"Project configuration",children:[(0,r.jsxs)("fieldset",{className:V,children:[(0,r.jsx)("legend",{children:"1. Stack, Build System & Toolchain"}),(0,r.jsxs)("div",{className:"fieldRow_KeVX",children:[(0,r.jsxs)("div",{className:z,role:"radiogroup","aria-label":"Test runner",children:[(0,r.jsx)("span",{className:W,children:"Test Runner"}),(0,r.jsx)("div",{className:q,children:et.map(t=>(0,r.jsxs)("label",{className:`${J} ${e.runner===t.id?X:""}`,children:[(0,r.jsx)("input",{type:"radio",name:"runner",value:t.id,checked:e.runner===t.id,onChange:()=>{var e;return e=t.id,void(c(""),a(a=>({...a,runner:e,artifactId:w?a.artifactId:T(e,a.surfaces[0]||"web")})))}}),(0,r.jsx)("span",{children:t.label})]},t.id))})]}),(0,r.jsxs)("div",{className:z,role:"radiogroup","aria-label":"Build system",children:[(0,r.jsx)("span",{className:W,children:"Build System"}),(0,r.jsx)("div",{className:q,children:er.map(t=>(0,r.jsxs)("label",{className:`${J} ${e.buildSystem===t.id?X:""}`,children:[(0,r.jsx)("input",{type:"radio",name:"buildSystem",value:t.id,checked:e.buildSystem===t.id,onChange:()=>{var e;return e=t.id,void(c(""),a(a=>({...a,buildSystem:e})),b("maven"===e?"pom.xml":"build.gradle.kts"))}}),(0,r.jsx)("span",{children:t.label})]},t.id))})]})]}),(0,r.jsxs)("div",{className:B,children:[(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"SHAFT Release"}),(0,r.jsx)("select",{value:e.shaftVersion,onChange:e=>a(a=>({...a,shaftVersion:e.target.value})),children:H.map(e=>(0,r.jsx)("option",{value:e,children:e},e))})]}),(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Java Toolchain"}),(0,r.jsx)("select",{value:e.javaVersion,onChange:e=>a(a=>({...a,javaVersion:e.target.value})),children:x.map(e=>(0,r.jsxs)("option",{value:e,children:["JDK ",e]},e))})]}),(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Starter Examples"}),(0,r.jsxs)("select",{value:e.exampleLevel,onChange:e=>a(a=>({...a,exampleLevel:e.target.value})),children:[(0,r.jsx)("option",{value:"rich",children:"Rich assertions"}),(0,r.jsx)("option",{value:"minimal",children:"Minimal skeleton"})]})]})]}),(0,r.jsxs)("label",{className:K,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.includeWrapper,onChange:e=>a(a=>({...a,includeWrapper:e.target.checked}))}),(0,r.jsxs)("span",{children:["Include ","maven"===e.buildSystem?"Maven Wrapper (mvnw)":"Gradle Wrapper (gradlew)"]})]})]}),(0,r.jsxs)("fieldset",{className:V,children:[(0,r.jsx)("legend",{children:"2. Test Surfaces (Multi-Select)"}),(0,r.jsx)("div",{className:"surfaceGrid_zDtu",children:j.map(t=>{let s=e.surfaces.includes(t.id),i=s&&1===e.surfaces.length;return(0,r.jsxs)("label",{className:`checkCard_zzPs ${s?X:""}`,children:[(0,r.jsx)("input",{type:"checkbox",checked:s,disabled:i,onChange:e=>{var r,s;return r=t.id,s=e.target.checked,void(c(""),a(e=>{let a=s?Array.from(new Set([...e.surfaces,r])):e.surfaces.filter(e=>e!==r),t=a.length?a:[r];return{...e,surfaces:t,artifactId:w?e.artifactId:T(e.runner,t[0])}}))}}),(0,r.jsxs)("div",{children:[(0,r.jsx)("strong",{children:t.label}),(0,r.jsx)("small",{children:t.summary})]})]},t.id)})})]}),(0,r.jsxs)("fieldset",{className:V,children:[(0,r.jsx)("legend",{children:"3. Project Coordinates & Package"}),(0,r.jsxs)("div",{className:"twoCol_XTgS",children:[(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Group ID"}),(0,r.jsx)("input",{value:e.groupId,"aria-invalid":!!eb.groupId,onChange:e=>a(a=>({...a,groupId:e.target.value}))}),eb.groupId?(0,r.jsx)("small",{className:Y,children:eb.groupId}):null]}),(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Artifact ID"}),(0,r.jsx)("input",{value:e.artifactId,"aria-invalid":!!eb.artifactId,onChange:e=>{es(!0),a(a=>({...a,artifactId:e.target.value}))}}),eb.artifactId?(0,r.jsx)("small",{className:Y,children:eb.artifactId}):null]}),(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Project Version"}),(0,r.jsx)("input",{value:e.version,"aria-invalid":!!eb.version,onChange:e=>a(a=>({...a,version:e.target.value}))}),eb.version?(0,r.jsx)("small",{className:Y,children:eb.version}):null]}),(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Base Java Package"}),(0,r.jsx)("input",{value:e.basePackage,"aria-invalid":!!eb.basePackage,onChange:e=>a(a=>({...a,basePackage:e.target.value}))}),eb.basePackage?(0,r.jsx)("small",{className:Y,children:eb.basePackage}):null]})]})]}),(0,r.jsxs)("fieldset",{className:V,children:[(0,r.jsx)("legend",{children:"4. Modular SHAFT Capabilities"}),(0,r.jsx)("div",{className:"moduleGrid_komx",children:S.map(t=>{let s="shaft-visual"===t.artifactId&&(e.surfaces.includes("web")||e.surfaces.includes("visual"))||"shaft-sikulix"===t.artifactId&&e.surfaces.includes("desktop"),i=s||ey.includes(t.artifactId);return(0,r.jsxs)("div",{className:`moduleOption_blL7 ${i?X:""}`,children:[(0,r.jsx)("input",{id:`module-${t.artifactId}`,type:"checkbox",checked:i,disabled:s,onChange:e=>{var r,s;return r=t.artifactId,s=e.target.checked,void(c(""),a(e=>({...e,modules:s?Array.from(new Set([...e.modules,r])):e.modules.filter(e=>e!==r)})))}}),(0,r.jsxs)("div",{children:[(0,r.jsx)("label",{htmlFor:`module-${t.artifactId}`,children:t.title}),(0,r.jsxs)("p",{children:[t.description," ",(0,r.jsx)(n.A,{to:t.href,children:"Docs"})]})]})]},t.artifactId)})})]}),(0,r.jsxs)("fieldset",{className:V,children:[(0,r.jsx)("legend",{children:"5. Runtime Properties & Reporting"}),(0,r.jsxs)("div",{className:B,children:[(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Target Browser"}),(0,r.jsxs)("select",{value:e.properties.targetBrowser,onChange:e=>ew("targetBrowser",e.target.value),children:[(0,r.jsx)("option",{value:"chrome",children:"Chrome"}),(0,r.jsx)("option",{value:"firefox",children:"Firefox"}),(0,r.jsx)("option",{value:"edge",children:"Edge"}),(0,r.jsx)("option",{value:"safari",children:"Safari"})]})]}),(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Parallel Mode"}),(0,r.jsxs)("select",{value:e.properties.parallelMode,disabled:"testng"!==e.runner,onChange:e=>ew("parallelMode",e.target.value),children:[(0,r.jsx)("option",{value:"NONE",children:"NONE"}),(0,r.jsx)("option",{value:"METHODS",children:"METHODS"}),(0,r.jsx)("option",{value:"CLASSES",children:"CLASSES"}),(0,r.jsx)("option",{value:"TESTS",children:"TESTS"})]})]}),(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Retry Attempts"}),(0,r.jsx)("input",{type:"number",min:0,max:5,value:e.properties.retryCount,onChange:e=>ew("retryCount",Number(e.target.value)||0)})]})]}),(0,r.jsxs)("label",{className:Z,children:[(0,r.jsx)("span",{children:"Base URL"}),(0,r.jsx)("input",{value:e.properties.baseUrl,onChange:e=>ew("baseUrl",e.target.value)})]}),(0,r.jsxs)("div",{className:q,children:[(0,r.jsxs)("label",{className:K,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.properties.headless,onChange:e=>ew("headless",e.target.checked)}),(0,r.jsx)("span",{children:"Headless"})]}),(0,r.jsxs)("label",{className:K,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.properties.allureReport,onChange:e=>ew("allureReport",e.target.checked)}),(0,r.jsx)("span",{children:"Allure 3 report"})]}),(0,r.jsxs)("label",{className:K,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.properties.shaftDashboard,onChange:e=>ew("shaftDashboard",e.target.checked)}),(0,r.jsx)("span",{children:"SHAFT Dashboard"})]})]})]}),(0,r.jsxs)("fieldset",{className:V,children:[(0,r.jsx)("legend",{children:"6. CI/CD, Container Grid & Hygiene"}),(0,r.jsx)("div",{className:q,children:ea.map(t=>(0,r.jsxs)("label",{className:K,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.ciProviders.includes(t.id),onChange:e=>{var r,s;return r=t.id,s=e.target.checked,void(c(""),a(e=>({...e,ciProviders:s?Array.from(new Set([...e.ciProviders,r])):e.ciProviders.filter(e=>e!==r)})))}}),(0,r.jsx)("span",{children:t.label})]},t.id))}),(0,r.jsxs)("div",{className:q,children:[(0,r.jsxs)("label",{className:K,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.includeDockerGrid,onChange:e=>a(a=>({...a,includeDockerGrid:e.target.checked}))}),(0,r.jsx)("span",{children:"Docker Selenium Grid 4 (docker-compose.yml)"})]}),(0,r.jsxs)("label",{className:K,children:[(0,r.jsx)("input",{type:"checkbox",checked:e.includeDependabot,onChange:e=>a(a=>({...a,includeDependabot:e.target.checked}))}),(0,r.jsx)("span",{children:"Grouped weekly Dependabot"})]})]})]})]}),(0,r.jsx)("aside",{className:"previewPane_hxFN","aria-label":"Live project preview and download",children:(0,r.jsxs)("div",{className:"previewCard_CZfL",children:[(0,r.jsxs)("div",{className:"previewHeader_jXbt",children:[(0,r.jsxs)("div",{children:[(0,r.jsx)("h2",{className:U,children:"Live File Preview"}),(0,r.jsxs)("span",{className:"muted_ei5s",children:[ej.length," files \xb7 ","maven"===e.buildSystem?"Maven":"Gradle"," \xb7 JDK ",e.javaVersion]})]}),(0,r.jsxs)("div",{className:"previewActions_Gc0I",children:[(0,r.jsx)("button",{type:"button",className:Q,onClick:ek,disabled:ei||ev,children:ei?"Generating...":"Download ZIP"}),(0,r.jsx)("button",{type:"button",className:ee,onClick:()=>eA("Shareable URL","u">typeof window?window.location.href:""),children:"Share Link"}),(0,r.jsx)("button",{type:"button",className:ee,onClick:()=>{let a;return eA("CLI quickstart",(a="maven"===e.buildSystem?"mvn -B test":"./gradlew test",[`# Unzip ${e.artifactId}.zip and verify locally (JDK ${e.javaVersion}):`,`unzip ${e.artifactId}.zip && cd ${e.artifactId}`,a].join("\n")))},children:"Copy CLI"}),(0,r.jsx)("button",{type:"button",className:ee,onClick:function(){a(y(u)),c(""),es(!1),b("pom.xml"),eo(null),ed(""),ep("Reset configuration to defaults.")},children:"Reset"})]})]}),eu?(0,r.jsx)("p",{className:"statusBanner_IWq2",role:"status","aria-live":"polite",children:eu}):null,ec?(0,r.jsxs)("section",{className:"errorMessage_sP3z",role:"alert",ref:eg,tabIndex:-1,children:[(0,r.jsx)("h3",{children:"We could not generate your project"}),(0,r.jsx)("p",{children:ec}),(0,r.jsx)("button",{type:"button",className:Q,onClick:ek,children:"Retry"})]}):null,null!==el?(0,r.jsxs)("section",{className:"successBanner_g7ru","aria-live":"polite",ref:eg,tabIndex:-1,children:[(0,r.jsx)("strong",{children:"Project Generated Successfully"})," (",el," files in"," ",(0,r.jsxs)("code",{children:[e.artifactId,".zip"]}),")"]}):null,(0,r.jsxs)("div",{className:"previewSplit_CQt9",children:[(0,r.jsx)("nav",{className:"fileTree_I_ma","aria-label":"Generated project files",children:ej.map(e=>(0,r.jsx)("button",{type:"button",className:`fileTreeItem_mzL_ ${eS===e?"fileTreeActive_bdzT":""}`,onClick:()=>b(e),children:e},e))}),(0,r.jsxs)("div",{className:"codePreviewBox_Px0f",children:[(0,r.jsxs)("div",{className:"codePreviewBar_HTH1",children:[(0,r.jsx)("code",{children:eS}),(0,r.jsx)("button",{type:"button",className:"copyFileBtn_VRKp",onClick:()=>eA(eS,ex[eS]||""),children:"Copy file"})]}),(0,r.jsx)("pre",{className:"codePre_nhPc",tabIndex:0,role:"region","aria-label":`Code preview for ${eS}`,children:(0,r.jsx)("code",{children:ex[eS]||""})})]})]})]})})]})]})}),ei&&(0,r.jsx)("div",{className:"generationOverlay_Xotw",role:"status","aria-live":"polite","aria-label":"Generating project",children:(0,r.jsxs)("div",{className:"generationContent_q_IN",children:[(0,r.jsx)("strong",{children:"Generating your project"}),(0,r.jsx)("span",{children:"Bundling offline ZIP archive..."})]})})]})}},28552(e){e.exports=JSON.parse('{"engineVersion":"10.4.20261217","javaVersion":"25","mavenVersion":"3.9"}')}}]);