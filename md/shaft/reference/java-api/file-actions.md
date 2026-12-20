# FileActions — Java 25 API Reference

Cross-OS file IO, SHA-256 hashing, archive extraction, PDF text extraction, and directory diffs.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/file-actions
Hub Index: https://docs.automatest.org/llms.txt

# FileActions

Cross-OS file IO, SHA-256 hashing, archive extraction, PDF text extraction, and directory diffs.

- **Surface:** Files
- **JavaDoc:** [FileActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/cli/FileActions.html)

## Public methods

- `copyFile()`
- `copyFileFromJar()`
- `copyFileToLocalMachine()`
- `copyFolder()`
- `copyFolderFromJar()`
- `createFile()`
- `createFolder()`
- `deleteFile()`
- `deleteFolder()`
- `doesFileExist()`
- `downloadFile()`
- `getAbsolutePath()`
- `getFileChecksum()`
- `getFileList()`
- `getInstance()`
- `listFilesInDirectory()`
- `readFile()`
- `readFileAsByteArray()`
- `readPDF()`
- `renameFile()`
- `unpackArchive()`
- `writeToFile()`
- `zipFiles()`

## Usage example

```java
var files = SHAFT.CLI.file();
files.createFile("target/", "demo.txt");
var exists = files.doesFileExist("target/demo.txt");
SHAFT.Validations.assertThat().object(exists).isEqualTo(true);
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
