# BlueRegister

[English](README.md) | [Tiếng Việt](README.vi.md)

BlueRegister is a browser extension designed to automate course registration on the HCMUS portal **specifically for the APCS program**.

## Features

-   Automatically adds a course code (Mã MG) column to the course registration tables.
-   Automates the process of registering for courses by sending repeated registration requests.

## Installation

1. Clone or download the repository to your local machine.
2. Open your Chromium-based browser (e.g., Chrome, Edge).
3. Go to `chrome://extensions/` and enable "Developer mode".
4. Click "Load unpacked" and select the `BlueRegister` directory.

## How to Use

1. Navigate to the HCMUS course registration portal at:
    ```
    https://portal.ctdb.hcmus.edu.vn/dang-ky-hoc-phan/sinh-vien-apcs
    ```
2. The extension will automatically enhance the course tables with additional information.
3. To automate registration for specific courses, you can run the `register.js` script in the browser console or as part of the extension (if integrated).
    - Edit the `courseIds` array in `register.js` to include the desired courses codes.
    - The script will attempt to register for each course up to the specified retry limit.

## Demo

Soon<sup>TM</sup>

## Notes

-   Ensure you are logged in to the portal before using the extension.
-   For advanced automation, modify the `register.js` script as needed.
