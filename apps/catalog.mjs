import {readdirSync,readFileSync} from 'node:fs'
export const person = 'Abhishek Raj Shrivastava'
export const email = 'shreedesk.ars@gmail.com'
export const origin='https://shreedesk.in'
export const sites = {
office:{name:'ShreeDesk Office',brand:'Office',icon:'Files',color:'#185ae6',title:'Online document, CSV and word tools',desc:'Write a document, edit a small spreadsheet, count words or organise tasks. Work in your browser and keep a copy on your device.',tools:[
 ['document-editor','Document editor','FilePenLine','Write, format and print a document or download a text file.','Start with a title, then type or paste plain text. Use the toolbar to format selected words. Print to preserve formatting, or save a plain text copy for editing later.'],
 ['spreadsheet-editor','CSV spreadsheet editor','Sheet','Edit a table, add rows and columns, and total a numeric column.','Open a CSV or start with the blank grid. The first row holds column names. Choose a column for its sum and average. Download your updated CSV before leaving.'],
 ['word-counter','Word and character counter','WholeWord','Count words, characters, lines and estimated reading time as you type.','Paste an essay or caption. The counter splits words on spaces and uses 200 words per minute for the reading estimate. Characters are counted as Unicode code points.'],
 ['task-list','Task list','ListChecks','Add, complete and filter tasks. Save a checklist as a text file.','Enter one task at a time. Check finished tasks and switch to the open list to focus. Tasks are saved in this browser when storage is available.']
]},
pdf:{name:'PDFMaster',brand:'PDFMaster',icon:'FileText',color:'#d83041',title:'PDF tools for everyday work',desc:'Combine documents, extract pages, rotate scans and convert images. Your files are processed in this browser.',tools:[
 ['merge-pdf','Merge PDF files','Files','Combine two or more PDFs into one file in your chosen order.','Select PDFs together or add them one by one. Reorder the list before merging. The first file becomes the beginning of your new document.'],
 ['split-pdf','Split PDF and extract pages','Scissors','Save selected pages or reorder them into a new PDF.','Choose a PDF, then type page numbers or ranges. For example, 4, 1-2 creates a three-page PDF in that order. Repeated numbers make extra copies.'],
 ['rotate-pdf','Rotate PDF pages','RotateCw','Turn all pages or just the sideways scans in a PDF.','Choose a clockwise angle. Leave the range empty to turn every page, or enter 2, 4-6 to rotate a selection. The original remains unchanged.'],
 ['images-to-pdf','JPG and PNG to PDF','Images','Turn a set of photos or screenshots into a multi-page PDF.','Arrange your images, then choose the original proportions or A4 paper. Each image gets one page. A4 uses the best orientation and keeps the full image visible.'],
 ['compress-pdf','Compress a scanned PDF','FileDown','Make an image-based copy of a large scanned PDF at a lower resolution.','Use this on scans. Compression flattens each page to a JPEG, removing selectable text, links, forms and signatures. Compare sizes and keep the original if it is smaller.'],
 ['pdf-to-jpg','PDF to JPG','FileImage','Save a PDF page as a high-quality JPEG image.','Select a PDF and the page to convert. Choose a resolution, preview the image and download the result. Text in the image is no longer selectable.']
]},
data:{name:'ShreeDesk Data',brand:'Data',icon:'ChartColumn',color:'#007e69',title:'CSV and data tools',desc:'Clean a table, check a column of numbers, convert CSV to JSON or draw a bar chart. Start with a file or paste your data.',tools:[
 ['csv-cleaner','CSV cleaner','TableProperties','Trim extra spaces, remove empty rows and find duplicate records.','Paste a table with headers. Choose the cleanup rules, review the count of removed rows and export a new CSV. Duplicate checks compare every field, including letter case.'],
 ['statistics-calculator','Statistics calculator','Calculator','Calculate mean, median, mode, range and standard deviation.','Enter numbers separated by commas, spaces or new lines. Do not use thousands separators. Switch between sample and population to see how the denominator changes.'],
 ['csv-to-json','CSV to JSON converter','Braces','Turn a CSV with headers into a formatted array of JSON records.','Use distinct column names in row one. Every value stays a string so leading zeros survive. Quoted commas and multi-line cells are supported.'],
 ['bar-chart-maker','Bar chart maker','ChartBar','Create a bar chart from two CSV columns and save a PNG.','Paste a heading row followed by a label and a number for each bar. Keep labels short. Positive and negative numbers share one zero baseline.']
]},
play:{name:'ShreeDesk Play',brand:'Play',icon:'Gamepad2',color:'#703cd2',title:'Free browser games',desc:'Play quick games of memory, words and timing. Challenge a friend on the same screen or play on your own.',tools:[
 ['memory-match','Memory match','Brain','Flip tiles to find eight matching pairs in as few moves as possible.','Select two tiles. A match stays face up, while a mismatch turns back over. Try remembering a location for each symbol. Each pair of selections counts as one move.'],
 ['tic-tac-toe','Tic-tac-toe','Grid3x3','Play against the computer or a friend on the same screen.','Choose an opponent. X moves first. Place three identical marks in a row, column or diagonal to win. A full board with no winning line is a draw.'],
 ['word-scramble','Word scramble','Shuffle','Unscramble five words with a clue for each round.','Read the hint and rearrange the letters. Try again after a wrong answer or reveal a difficult word. Only solved words add a point.'],
 ['reaction-test','Reaction time test','Timer','Test how quickly you react to a colour change over five rounds.','Press start and wait for the panel to say Tap now. Click, tap or press Space when it changes. An early click restarts the round. Device and display latency affect the result.']
]},
blog:{name:'ShreeDesk Blog',brand:'Blog',icon:'BookOpen',color:'#a94d08',title:'Essays and practical guides',desc:'Essays on privacy, AI and digital life, with step-by-step tutorials on PDFs, data, productivity and browser tools. Search by task or explore a topic.',tools:[]},
labs:{name:'ShreeDesk Labs',brand:'Labs',icon:'FlaskConical',color:'#076baf',title:'Image, QR and developer tools',desc:'Create QR codes, resize images, format JSON, check contrast or convert units. Try each utility without an account.',tools:[
 ['qr-code-generator','QR code generator','QrCode','Make a downloadable QR code for a link or plain text.','Paste a complete web address including https or enter a short message. Generate the code and scan it with a phone before printing. The destination is encoded directly.'],
 ['photo-signature-resizer','Photo & Signature Resizer in KB','Image','Resize a photo or signature to the pixel size and KB limit your form asks for.','Enter the width, height and maximum KB written in your form notification, then choose your image. Fit the whole image on a white background, or crop it from the centre. Use the size stated in the official notification. Your file is not uploaded.'],
 ['video-toolkit','Video Toolkit: Trim, Crop to 9:16, Compress, Extract Audio','Play','Trim your own video, crop it for Reels and Shorts, reduce its size or save the audio.','Use videos you made or have permission to edit. It does not download from social media links. Limits: 200 MB and 5 minutes per export. Exporting takes as long as the clip, so keep this tab open and visible. The video format (MP4 or WebM) depends on your browser. Your file is not uploaded.'],
 ['image-resizer','Image resizer','Image','Resize a JPEG, PNG or WebP image and export a new copy.','Choose an image and enter its target width or height in pixels. Keep proportions locked to prevent distortion. JPEG output uses a white background for transparent pixels.'],
 ['json-formatter','JSON formatter and validator','CodeXml','Validate, indent or minify a JSON document and save it as a file.','Paste JSON with double-quoted keys. Format for reading or minify for transport. Standard JavaScript numbers can round very long identifiers, so keep those quoted.'],
 ['contrast-checker','Colour contrast checker','Pipette','Compare foreground and background colours with a live preview.','Choose a text and background colour or paste six-digit hex values. The ratio compares relative luminance. Evaluate normal and large text separately.'],
 ['unit-converter','Unit converter','Ruler','Convert length, mass, area, temperature and digital storage units.','Choose a quantity and the two units. Type a value to see the result and swap the units to reverse the calculation. Digital storage includes decimal and binary sizes.']
]}}
export const guides=[
 ['combine-scans','How to combine scanned pages into one PDF','PDFs','ScanLine','Assemble a multi-page form in a clear reading order and catch rotated pages before you send it.','pdf/images-to-pdf',[
 ['Start with the first and last pages','Lay out the pages before scanning. If your phone saves pictures with time-based names, it is easy to put a rescan at the end. Rename your files 01, 02 and 03 before adding them to a long document.'],
 ['Choose the right input','For JPEG or PNG files, open JPG and PNG to PDF. For files already saved as PDFs, use Merge PDF. Arrange the list from cover to appendix. If page 2 was photographed again, remove the first copy.'],
 ['Choose the page shape','A4 is convenient for office printing. Original proportions help with receipts or wide diagrams. Check that the edges of the page, dates and signatures are visible.'],
 ['Check the exported copy','Open the download, read the smallest print and compare its page count with the stack on your desk. Use Rotate PDF if one page is sideways. Keep the source images until the recipient confirms the document is usable.']]],
 ['pdf-size','Why a smaller PDF can become harder to read','PDFs','FileDown','Decide when to compress scans and when to keep searchable text.','pdf/compress-pdf',[
 ['Test the text first','Try selecting a sentence in the PDF. If it copies cleanly, the file contains text or a recognised text layer. Flattening it into page images removes that layer. Keep the searchable original.'],
 ['Treat scans differently','A scan with a large blank margin still contains pixels for that margin. Lowering the resolution can reduce file size, but very small labels, stamps and light handwriting may disappear. Start with the balanced option.'],
 ['Compare the results','Look at both the file sizes and a page at normal zoom. If the output is larger, the source was probably already well compressed. For interactive forms and signed files, share the unmodified original where appropriate.']]],
 ['csv-identifiers','How to keep leading zeros in CSV data','Data','Table2','Keep codes such as 0042 intact when moving a table between tools.','data/csv-to-json',[
 ['Decide what the value means','A student code can look numeric without being a quantity. Adding two student IDs makes no sense. Treat an ID, postal code or invoice reference as text from the start.'],
 ['Check the source file','Open the raw CSV in a text editor. If 0042 is already stored as 42, you need the original records or a confirmed length rule to recover the value. Guessing can create invalid identifiers.'],
 ['Import and verify','Choose a text column when importing into a spreadsheet. When converting to JSON, check that the code appears as a quoted string. Compare the first, last and several unusual codes against your source.']]],
 ['mean-median','When should you use the median instead of the mean?','Data','Calculator','Use a five-value example to understand how one unusual observation changes a summary.','data/statistics-calculator',[
 ['Try five delivery times','Enter 8, 9, 10, 11 and 62 minutes into the calculator. The total is 100 minutes, giving a mean of 20. The middle value in sorted order is 10.'],
 ['Ask which question matters','If you want to describe a typical delivery, 10 minutes represents the middle of this set. If you need to allocate a total amount of staff time, all 100 minutes matter, including the long trip.'],
 ['Keep the exception visible','Check the 62-minute value before assuming it is an error. Report both the median and the range of 8 to 62 minutes when the delay is relevant. Replace 62 with 12 and see which summary moves.']]],
 ['print-a-qr','How to test a QR code before printing','Tools','QrCode','A simple check for links, margins and scanning distance.','labs/qr-code-generator',[
 ['Use the final destination','Paste the complete address. Open it in a private window to see whether a visitor without your account can reach the destination. A login-only document may scan correctly and still be inaccessible.'],
 ['Protect the white margin','Download the PNG and leave the empty border around it. A patterned background or logo covering part of the pattern can make recognition harder. A shorter URL can produce a less dense code.'],
 ['Test a physical copy','Print one copy at the intended size. Scan it at a realistic viewing distance, in the light where it will be displayed. Confirm the page title and the address before printing the rest.']]],
 ['meeting-notes','Turn meeting notes into an action list','Office','ListChecks','A short template for making decisions and follow-ups easy to track.','office/task-list',[
 ['Separate decisions from discussion','Start with the meeting date and a one-line description. Write each agreed decision on a separate line. Put unresolved questions in a short section at the end.'],
 ['Name the next action','“Discuss brochure” is difficult to finish. “Mira to send the corrected two-page brochure by Friday” identifies the owner, the deliverable and the deadline. Add that sentence as a task.'],
 ['Keep a portable copy','Mark finished actions after checking the result. Download the checklist before changing devices or clearing browser storage. At the next meeting, start with open items and update dates explicitly.']]]
]
const dir=new URL('./posts/',import.meta.url)
const posts=readdirSync(dir).filter(f=>f.endsWith('.md')).sort().map(f=>{const [title,desc,,...body]=readFileSync(new URL(f,dir),'utf8').replace(/\r/g,'').trim().split('\n')
const safe=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;')
const parts=body.join('\n').split(/^## /m).map((block,i)=>{const lines=block.trim().split('\n'),head=i?lines.shift():'';return [safe(head),lines.join('\n').trim().split(/\n\s*\n/).map(safe).join('</p><p>')]})
return [f.slice(0,-3).replace(/^\d+-/,''),title,'Essays','BookOpen',desc,null,parts]})
guides.unshift(...posts)
sites.blog.tools=guides.map(([id,title,topic,icon,desc])=>[id,title,icon,desc,topic])
