# Bundled document readers

These files let StudyGOAT read PDF, Word and PowerPoint uploads without the internet. They are unmodified files from the npm registry.

| File | Package | License | SHA-512 (base64) |
| --- | --- | --- | --- |
| `pdf.min.js` | pdfjs-dist 3.11.174 | Apache-2.0 | `q+4liFwdPC/bNdhUpZx6aXDx/h77yEQtn4I1slHydcbZK34nLaR3cAeYSJshoxIOq3mjEf7xJE8YWIUHMn+oCQ==` |
| `pdf.worker.min.js` | pdfjs-dist 3.11.174 | Apache-2.0 | `BbrZ76UNZq5BhH7LL7pn9A4TKQpQeNCHOo65/akfelcIBbcVvYWOFQKPXIrykE3qZxYjmDX573oa4Ywsc7rpTw==` |
| `jszip.min.js` | jszip 3.10.1 | MIT (dual licensed) | `XMVd28F1oH/O71fzwBnV7HucLxVwtxf26XV8P4wPk26EDxuGZ91N8bsOttmnomcCD3CS5ZMRL50H0GgOHvegtg==` |

`StudyGOAT.html` uses the same hashes to check the online copy when a single-file download has no bundled files. `tests/document-reading.cjs` checks the bundled files against them. pdf.js 3.x needs `isEvalSupported:false` (CVE-2024-4367). Keep that option when changing versions.
