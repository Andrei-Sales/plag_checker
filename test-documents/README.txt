TEST DOCUMENTS FOR PLAGIARISM CHECKER
======================================

This folder contains 4 test documents to validate the plagiarism detection system:

1. original-document.txt
   - Original content about AI in education
   - Upload this FIRST to establish a baseline

2. high-plagiarism-document.txt
   - ~85% similar to original document
   - Same topic with minor word changes (synonyms)
   - Expected result: HIGH RISK (60-90% similarity)

3. medium-plagiarism-document.txt
   - ~45% similar to original document
   - Same topic with more significant rephrasing
   - Expected result: MEDIUM RISK (30-60% similarity)

4. no-plagiarism-document.txt
   - Completely different topic (Physical Exercise)
   - No overlap with original content
   - Expected result: LOW RISK (<10% similarity)


HOW TO CONVERT TO DOCX FILES:
==============================

Method 1: Using Microsoft Word
1. Open Microsoft Word
2. Open each .txt file
3. File > Save As
4. Choose "Word Document (.docx)" as format
5. Save with same filename

Method 2: Using Google Docs
1. Go to docs.google.com
2. Create new document
3. Copy and paste content from .txt file
4. File > Download > Microsoft Word (.docx)

Method 3: Using Online Converter
1. Visit: cloudconvert.com or convertio.co
2. Upload .txt file
3. Select output format: DOCX
4. Download converted file


TESTING SEQUENCE:
================

Step 1: Upload original-document.docx
- Should upload successfully
- Shows "No other documents to compare"

Step 2: Upload high-plagiarism-document.docx
- Should detect HIGH similarity (60-90%)
- Should show original-document.docx as matched
- Risk level: HIGH (red)

Step 3: Upload medium-plagiarism-document.docx
- Should detect MEDIUM similarity (30-60%)
- Should show original-document.docx as matched
- Risk level: MEDIUM (yellow)

Step 4: Upload no-plagiarism-document.docx
- Should detect LOW or no similarity (<10%)
- Risk level: LOW (green)
- May not show any matches if similarity is below threshold

Step 5: Re-check previous documents
- Go to "My Documents" page
- Click "Check Plagiarism" on any document
- Compare against all other uploaded documents


EXPECTED SIMILARITY SCORES:
===========================

Original vs High Plagiarism:     75-90%
Original vs Medium Plagiarism:   40-55%
Original vs No Plagiarism:       <5%
High vs Medium Plagiarism:       50-65%
High vs No Plagiarism:           <5%
Medium vs No Plagiarism:         <5%


TROUBLESHOOTING:
================

If all documents show 0% similarity:
- Check that text was successfully extracted (check database)
- Verify the text isn't empty after normalization

If similarity is too high/low:
- Adjust weights in backend/src/utils/plagiarismDetector.ts
- Modify risk level thresholds

If upload fails:
- Check file size (must be under 10MB)
- Verify file format is .docx
- Check backend logs for errors
