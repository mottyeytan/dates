const { convertToHebrewDate } = require('./airtable-hebrew-dates');

// בדיקה מקומית של המרת תאריכים לעברית
function testDateConversion() {
    console.log('🧪 בדיקת המרת תאריכים לעברית\n');
    
    // דוגמאות לתאריכים בפורמטים שונים
    const testDates = [
        '2023-12-25',           // חג המולד
        '2024-01-01',           // ראש השנה האזרחית
        '2024-09-17',           // היום הנוכחי
        '2024-10-03',           // ראש השנה העברית (תשפ"ה)
        '2024-10-12',           // יום כיפור
        '2024-03-25',           // פסח
        '2023-09-16',           // ראש השנה העברית (תשפ"ד)
        new Date(),             // תאריך נוכחי כאובייקט Date
        'December 25, 2023',    // פורמט אמריקאי
        '25/12/2023',           // פורמט אירופאי
        'invalid-date',         // תאריך לא תקין - לבדיקת טיפול בשגיאות
        '',                     // מחרוזת ריקה
        null                    // null
    ];
    
    console.log('תאריך לועזי                → תאריך עברי');
    console.log('================================================');
    
    let successCount = 0;
    let errorCount = 0;
    
    testDates.forEach((date, index) => {
        try {
            const hebrewDate = convertToHebrewDate(date);
            
            if (hebrewDate) {
                console.log(`${String(date).padEnd(25)} → ${hebrewDate}`);
                successCount++;
            } else {
                console.log(`${String(date).padEnd(25)} → ❌ שגיאה בהמרה`);
                errorCount++;
            }
        } catch (error) {
            console.log(`${String(date).padEnd(25)} → ❌ ${error.message}`);
            errorCount++;
        }
    });
    
    console.log('\n📊 סיכום הבדיקה:');
    console.log(`✅ המרות מוצלחות: ${successCount}`);
    console.log(`❌ שגיאות: ${errorCount}`);
    console.log(`📋 סך הכל: ${testDates.length}`);
    
    if (successCount > 0) {
        console.log('\n🎉 המערכת עובדת כראוי! אפשר להמשיך לעבודה עם Airtable');
    } else {
        console.log('\n⚠️  יש בעיה במערכת. בדוק את ההתקנה של חבילת hebcal');
    }
}

// הרצת הבדיקה
if (require.main === module) {
    testDateConversion();
}

module.exports = { testDateConversion };
