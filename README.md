# leftout

Compare an AI summary with the document it came from. See what it leaves out and what it made up.

**[Try it](https://thinuda-git.github.io/leftout/)**

![A document with three missing parts marked in yellow, and two wrong sentences marked in pink](screenshot.png)

Students, lawyers and managers now read the AI summary instead of the document. The summary sounds complete, so nobody notices that it skipped the exam rules or the notice period, or changed a number on the way.

leftout puts the two side by side:

- **Yellow** marks every part of your document that the summary never mentions.
- **Pink** marks sentences in the summary that are not in your document, and numbers, names and "not"s that do not match it.
- **Click any sentence** in the summary to jump to the place it comes from.
- **One button** copies a message that asks the AI to add the missing parts and correct the rest. Paste it back into your chat.

It reads PDF, Word, PowerPoint and text files, or anything you paste. Both texts stay on your device. The page has no server and cannot send anything, and it uses no AI of its own.

## How it works

Every part of a document has words that belong mostly to that part. A summary sentence comes from the parts whose own words it uses. Parts that no sentence comes from were left out. Sentences that come from nowhere were probably made up.

It matches word stems, so "calibrated" and "calibration" count as the same. It works in most languages, as long as the document and the summary use the same one.

## How good is it?

I wrote 13 documents, such as lecture slides, a rental agreement, a research paper and a short story. For each one I wrote a summary the way an AI would, left some parts out on purpose and added false sentences.

| | 8 documents used to build it | 5 documents it had never seen |
|---|---|---|
| Missing parts found | 22 of 22 | 11 of 11 |
| Parts wrongly called missing | 0 of 39 | 0 of 21 |
| False sentences caught | 11 of 11 | 7 of 8 |
| True sentences wrongly marked | 0 of 38 | 0 of 20 |

This is a small test with documents of one or two pages. Expect some mistakes with longer and messier ones.

## What it cannot do

It compares words, numbers and names. It does not understand meaning.

- It misses a false sentence that uses the right words, such as "inflation does not benefit people with loans" when the document says they gain from it.
- It can mark a true sentence that uses completely different words.
- "Not in your document" does not mean "false". It means you should check.
- It cannot read scans, because they are pictures of text.

## Work on it

Open `index.html` in a browser. There is nothing to install or build. The comparison is in `core.js`, the file readers are in `files.js`, and the test documents are in `samples`.

```
node --test
```

PDF files are read with [pdf.js](https://github.com/mozilla/pdf.js) by Mozilla (Apache License 2.0), which is included in `vendor`.

## License

[MIT](LICENSE)
