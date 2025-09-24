# XLS File Comparator

This is a simple web-based application to compare two XLS files.

## Features

*   Compares two XLS files and identifies missing records.
*   For records that exist in both files, it highlights the fields that are different.

## How to Use

1.  Open the `index.html` file in your web browser.
2.  Click on the "Choose File" button for the first file and select your XLS file.
3.  Click on the "Choose File" button for the second file and select your other XLS file.
4.  Click the "Compare" button.
5.  The results of the comparison will be displayed below the button.

## XLS File Format Requirements

*   The application assumes that the first sheet of each XLS file contains the data to be compared.
*   The first row of the sheet must be the header row. The headers of both files must be identical.
*   The first column of the sheet must be a unique identifier (key) for each record. This key is used to match records between the two files.

## Understanding the Results

The comparison results are displayed in a table with the following color codes:

*   **Yellow rows**: These are records that exist in both files but have some different fields. The different fields are also highlighted in yellow and show the change in the format `old value -> new value`.
*   **Red rows**: These are records that are missing in one of the files. The "Status" column will indicate which file the record is missing from.

## Dependencies

This application uses the [SheetJS/xlsx](https://github.com/SheetJS/js-xlsx) library for parsing XLS files. The library is included via a CDN, so no installation is required.
