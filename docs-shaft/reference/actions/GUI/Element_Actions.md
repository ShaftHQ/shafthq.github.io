---
id: Element_Actions
title: Element Actions
sidebar_label: Element
description: "Interact with web elements using SHAFT Engine — click, type, drag and drop, select from dropdowns, handle iframes, and more."
keywords: [SHAFT, element actions, click, type, sendKeys, drag and drop, select, iframe, web automation, Selenium, isDisplayed]
tags: [web, element, actions, selenium]
---

To interact with web elements, use `driver.element()` followed by the desired action. All element actions require a `By` locator to identify the target element.

For trust-gated natural-language element workflows such as
`driver.act("click Save")`, see
[Natural Language Actions](./Natural_Language_Actions).

## Typing

Typing actions show the value being entered in the Allure step title. SHAFT
caps long or multiline values in the title so reports stay readable, keeps the
locator in step metadata, and adds the resolved element name only when the
engine captures one. Secure typing remains masked. If you're coming from
plain Selenium, `type()` is SHAFT's equivalent of `WebElement.sendKeys()`.

### type()

Clears the text field and types the specified text.

```java title="TypeExample.java"
By usernameField = By.id("username_textbox");
driver.element().type(usernameField, "john.doe");
```

### typeAppend()

Types text without clearing the field first — appends to existing content.

```java title="TypeAppendExample.java"
By textBox = By.id("username_textbox");
driver.element().type(textBox, "SHAFT");
driver.element().typeAppend(textBox, " Engine"); // field now contains "SHAFT Engine"
```

### typeSecure()

Types text in a secure manner — the value is masked in reports for sensitive data like passwords.

```java title="TypeSecureExample.java"
By passwordField = By.id("password_field");
driver.element().typeSecure(passwordField, "mySecretPassword");
```

### typeFileLocationForUpload()

Sets a file path for file upload input elements.

```java title="FileUploadExample.java"
By fileInput = By.xpath("//form//input[@type='file']");
driver.element().typeFileLocationForUpload(fileInput, "src/test/resources/testDataFiles/testUpload.txt");
```

### clear()

Clears text from a text field or text area.

```java title="ClearExample.java"
By textBox = By.id("username_textbox");
driver.element().clear(textBox);
```

## Clicking

### click()

Waits for the target element to be interactable, then clicks on it. Falls back to JavaScript click if the standard Selenium click fails.
Click reports keep the resolved element name in the step title and keep the
normalized locator, including Smart Locator labels, in step metadata.

```java title="ClickExample.java"
By signInButton = By.id("sign_in_btn");
driver.element().click(signInButton);
```

### clickAndHold()

Waits for the element to be clickable, then clicks and holds it.

```java title="ClickAndHoldExample.java"
driver.element().clickAndHold(elementLocator);
```

### clickUsingJavascript()

Clicks an element using JavaScript. Useful when the standard click fails due to element positioning or overlay issues.

```java title="ClickJsExample.java"
driver.element().clickUsingJavascript(elementLocator);
```

### doubleClick()

Performs a double click on the target element.

```java title="DoubleClickExample.java"
By doubleClickButton = By.className("double_click_btn");
driver.element().doubleClick(doubleClickButton);
```

## Hovering

### hover()

Hovers over the target element.

```java title="HoverExample.java"
By menuItem = By.tagName("span");
driver.element().hover(menuItem);
```

### hoverAndClick()

Hovers over an element to reveal a dropdown or menu, then clicks on a visible option.

```java title="HoverAndClickExample.java"
By hoverItem = By.linkText("Popular Toys");
By clickable = By.xpath("//a[contains(text(),'Video Games')]");
driver.element().hoverAndClick(hoverItem, clickable);
```

For multi-level hover menus, pass a list of locators to hover through before clicking:

```java title="MultiLevelHoverExample.java"
List<By> hoverLocators = new ArrayList<>();
hoverLocators.add(By.linkText("Popular Toys"));
hoverLocators.add(By.xpath("//a[contains(text(),'Video Games')]"));

By clickable = By.linkText("Car");
driver.element().hoverAndClick(hoverLocators, clickable);
```

## Scrolling

### scrollToElement()

Scrolls the page to bring the target element into view.

```java title="ScrollExample.java"
By footer = By.xpath("//a[@href='https://twitter.com/saucelabs']");
driver.element().scrollToElement(footer);
```

## Screenshots

### captureScreenshot()

Captures a screenshot of a specific element and attaches it to the report.

```java title="ElementScreenshotExample.java"
By element = By.id("chart");
driver.element().captureScreenshot(element);
```

## Drag and Drop

### Drag to Another Element

```java title="DragToElementExample.java"
By source = By.id("draggable");
By target = By.id("destination");
driver.element().dragAndDrop(source, target);
```

### Drag to a Position

```java title="DragToPositionExample.java"
By source = By.id("draggable");
driver.element().dragAndDrop(source, 500, 500);
```

### Drag by Offset

```java title="DragByOffsetExample.java"
By source = By.id("draggable");
driver.element().dragAndDropByOffset(source, 100, 50);
```

## Element Information

### getTagName()

Returns the HTML tag name of the target element.

```java title="GetTagNameExample.java"
String tagName = driver.element().getTagName(elementLocator);
```

### getAttribute()

Returns the value of a specific attribute.

```java title="GetAttributeExample.java"
By searchBox = By.cssSelector(".gLFyf.gsfi");
String nameAttr = driver.element().getAttribute(searchBox, "name");
```

### getCSSProperty()

Returns the value of a CSS property.

```java title="GetCssPropertyExample.java"
String width = driver.element().getCSSProperty(elementLocator, "width");
```

### getText()

Returns the visible text content of the target element.

```java title="GetTextExample.java"
String text = driver.element().getText(textElement);
```

### getSize()

Returns the size of the target element as a string.

```java title="GetSizeExample.java"
String elementSize = driver.element().getSize(elementLocator);
```

### getElementsCount()

Returns the number of elements matching a locator. The count is `findElements` matches and does not require `isDisplayed()`. `driver.element().isPresent(locator, timeout)` is true when `findElements` returns a match, including one with `isDisplayed()` false. A below-fold control that `findElements` does not return is not present; scrolling it into view is `swipeElementIntoView`.

`driver.element().isPresentInPageSource(locator)` reads the current page source once. It is true when that document lists the node, including `displayed=false`, even when `findElements` does not return it. `getPageSourceElementsCount(locator)` counts those nodes. The locator is an id, a name, an accessibility id, or an xpath. This read does not poll.

```java title="GetElementsCountExample.java"
int resultCount = driver.element().getElementsCount(By.cssSelector("h3.LC20lb"));
```

```java title="PageSourcePresenceExample.java"
By terms = SHAFT.GUI.Locator.accessibilityId("generic_termsAndConditions_checkBox");
boolean inTree = driver.element().isPresentInPageSource(terms);
int treeCount = driver.element().getPageSourceElementsCount(terms);
```

### isElementDisplayed()

Returns whether the element is currently displayed.

```java title="IsDisplayedExample.java"
boolean isVisible = driver.element().isElementDisplayed(elementLocator);
```

### Presence and state probes

Use these helpers when you need immediate presence checks, safe-viewport checks, multi-locator waits, or enabled/disabled state synchronization:

- `isPresentImmediately(locator)` checks immediately without polling whether at least one matching element exists.
- `isDisplayedInViewport(locator)` (and `isDisplayedInViewport(locator, topInsetFraction, bottomMaxFraction)`) checks whether the element is visible inside the safe viewport band.
- `waitUntilAnyPresent(timeout, locator1, locator2, ...)` polls candidate locators in order and returns an `Optional<By>` for the first match.
- `waitUntilEnabled(locator)` / `waitUntilEnabled(locator, timeout)` and `waitUntilDisabled(locator)` / `waitUntilDisabled(locator, timeout)` wait for an element's enabled/disabled state.

```java title="PresenceAndStateProbesExample.java"
boolean existsNow = driver.element().isPresentImmediately(elementLocator);
boolean inViewport = driver.element().isDisplayedInViewport(elementLocator);
Optional<By> matched = driver.element().waitUntilAnyPresent(Duration.ofSeconds(5), primaryBtn, fallbackBtn);
boolean ready = driver.element().waitUntilEnabled(submitBtn, Duration.ofSeconds(5));
boolean locked = driver.element().waitUntilDisabled(loadingBtn);
```

### isElementClickable()

Returns whether the element is clickable (visible and enabled).

```java title="IsClickableExample.java"
boolean isClickable = driver.element().isElementClickable(elementLocator);
```

## Dropdowns

### select()

Selects an option from a dropdown list by visible text.
Select reports show the selected value in the step title and keep the dropdown
locator in step metadata.

```java title="SelectExample.java"
By dropdown = By.id("dropdown");
driver.element().select(dropdown, "Option 1");
```

### getSelectedText()

Returns the currently selected option text from a dropdown.

```java title="GetSelectedTextExample.java"
By dropdown = By.id("dropdown");
String selected = driver.element().getSelectedText(dropdown);
```

## IFrames

### switchToIframe()

Switches driver focus to an iframe.

```java title="SwitchToIframeExample.java"
By iframeLocator = By.id("ifr_id");
driver.element().switchToIframe(iframeLocator);
```

### switchToDefaultContent()

Switches driver focus back to the main page content.

```java title="SwitchToDefaultExample.java"
driver.element().switchToDefaultContent();
```

### getCurrentFrame()

Returns the name or handle of the currently active iframe context. Useful for debugging iframe navigation state.

```java title="GetCurrentFrameExample.java"
String currentFrame = driver.element().getCurrentFrame();
```

## Clipboard Actions

Performs clipboard operations on a text field. Supported actions: `"copy"`, `"paste"`, `"cut"`, `"select all"`, `"unselect"`.

```java title="ClipboardExample.java"
driver.element().clipboardActions(textFieldLocator, "select all");
driver.element().clipboardActions(textFieldLocator, "copy");
```

## JavaScript Actions

### setValueUsingJavaScript()

Sets the value of an element using JavaScript — useful when the standard `type()` method does not work.

```java title="SetValueJsExample.java"
By inputField = By.id("username");
driver.element().setValueUsingJavaScript(inputField, "myUsername");
```

### submitFormUsingJavaScript()

Submits a form programmatically using JavaScript.

```java title="SubmitFormJsExample.java"
By formElement = By.id("loginForm");
driver.element().submitFormUsingJavaScript(formElement);
```

## Native Mobile Commands

### executeNativeMobileCommand()

Executes a native Appium mobile command with custom parameters. Use this for advanced mobile interactions not covered by the standard element actions, such as `mobile: scroll`, `mobile: swipe`, or platform-specific gestures.

```java title="NativeMobileCommandExample.java"
import java.util.Map;

// Scroll down on iOS
driver.element().executeNativeMobileCommand(
    "mobile: scroll",
    Map.of("direction", "down")
);

// Swipe on Android
driver.element().executeNativeMobileCommand(
    "mobile: swipeGesture",
    Map.of(
        "left", "100",
        "top", "500",
        "width", "200",
        "height", "200",
        "direction", "up",
        "percent", "0.75"
    )
);
```

:::note
This method is intended for mobile (Appium) test execution. The available commands and parameters depend on the Appium driver and the target platform (Android/iOS).
:::

## Wait methods

Use `waitUntil(...)` with a Selenium condition or lambda when an element action
depends on application state:

```java title="WaitMethodExamples.java"
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.ExpectedConditions;

driver.element().waitUntil(ExpectedConditions.textToBePresentInElementLocated(
    By.id("status"), "Success"));
driver.element().waitUntil(ExpectedConditions.elementToBeSelected(
    By.id("checkbox")));
driver.element().waitUntil(ExpectedConditions.numberOfElementsToBeMoreThan(
    By.cssSelector(".result"), 0));
```

## Table Data Extraction

Extracts table row data into a list of maps, where each map key is the column header.

```java title="TableDataExample.java"
List<Map<String, String>> tableData = driver.element().getTableRowsData(tableLocator);
```

:::note
This works with standard HTML tables that use `<thead>` with `<th>` elements for column headers and `<tbody>` with `<td>` elements for row data.
:::

## Fluent Chaining

All element actions support fluent chaining with `.and()`:

```java title="FluentChainingExample.java"
driver.element()
    .type(usernameField, "admin")
    .and().type(passwordField, "password")
    .and().click(loginButton);
```

## Clipboard, CSS, selection and upload helpers {/* #element-helpers */}

These `driver.element()` methods cover keyboard-clipboard flows, computed styles, and drag-and-drop uploads.

| Method | What it does |
| --- | --- |
| `clipboard()` | Returns clipboard actions scoped to the driver session. |
| `clipboard().copyAll(By locator)` | Selects all text in the element and copies it to the system clipboard (Ctrl+A, Ctrl+C). |
| `clipboard().cutAll(By locator)` | Selects all text, cuts it to the clipboard (Ctrl+A, Ctrl+X), and leaves the field empty. |
| `clipboard().deleteAll(By locator)` | Selects all text in the element and deletes it (Ctrl+A, Backspace). |
| `clipboard().paste(By locator)` | Pastes the current system clipboard contents into the element (Ctrl+V). |
| `get().cssValue(By locator, String propertyName)` | Returns the computed CSS value of the named property, for example `color` or `display`. |
| `get().selectedText(By locator)` | Returns the combined text of all selected `<option>` elements in a `<select>`. |
| `dropFileToUpload(By locator, String filePath)` | Uploads a file by simulating a drag-and-drop onto the target drop zone. |
| `switchToParentFrame()` | Switches focus from the current iframe to its parent frame. |

When a retained element action fails, SHAFT wraps the provider error in `ActionExecutionException`; call `originalFailure()` on it to get the underlying provider exception.

```java
driver.element().clipboard().copyAll(source);
driver.element().clipboard().paste(target);
String color = driver.element().get().cssValue(button, "background-color");
driver.element().dropFileToUpload(dropZone, "src/test/resources/testDataFiles/sample.pdf");
```

## Accessibility snapshots {/* #aria-snapshot */}

`ariaSnapshot(...)` captures the accessible-name tree of an element serialized as YAML. It is available on the legacy WebDriver element actions (`ariaSnapshot(By)`) and on the Playwright backend, which also accepts a `ShaftLocator` or a native Playwright `Locator`.

```java
String tree = driver.element().ariaSnapshot(By.id("main-nav"));
```

## SikuliX image actions {/* #sikulix-right-click */}

`rightClick(String pathToTargetElementImage)` and `rightClick(byte[] targetElement)` right-click the screen region that matches the target image.

## Related

- [Browser Actions](/shaft/reference/actions/GUI/Browser_Actions)
- [Element Identification](/shaft/reference/actions/GUI/Element_Identification)
- [Web](/shaft/testing/web)
