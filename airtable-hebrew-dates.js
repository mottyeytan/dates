const Airtable = require('airtable');
const { HDate } = require('hebcal');
const config = require('./config');

// בדיקה שכל הנתונים הנדרשים קיימים
function validateConfig() {
    const requiredFields = ['apiKey', 'baseId', 'tableName', 'dateColumnName', 'hebrewDateColumnName'];
    const missingFields = requiredFields.filter(field => 
        !config[field] || config[field].includes('YOUR_') || config[field].includes('_HERE')
    );
    
    if (missingFields.length > 0) {
        console.error('❌ שגיאה: חסרים פרטי הגדרה בקובץ config.js:');
        missingFields.forEach(field => {
            console.error(`   - ${field}: ${config[field]}`);
        });
        console.error('\nאנא ערוך את קובץ config.js ומלא את הפרטים הנדרשים.');
        return false;
    }
    return true;
}

// פונקציה להמרת תאריך לועזי לעברי
function convertToHebrewDate(gregorianDate) {
    try {
        // המרה של מחרוזת לתאריך
        let date;
        if (typeof gregorianDate === 'string') {
            date = new Date(gregorianDate);
        } else if (gregorianDate instanceof Date) {
            date = gregorianDate;
        } else {
            throw new Error('פורמט תאריך לא תקין');
        }
        
        // בדיקה שהתאריך תקין
        if (isNaN(date.getTime())) {
            throw new Error('תאריך לא תקין');
        }
        
        // המרה לתאריך עברי
        const hDate = new HDate(date);
        return hDate.toString('h');
    } catch (error) {
        console.error(`שגיאה בהמרת תאריך ${gregorianDate}:`, error.message);
        return null;
    }
}

// פונקציה עיקרית
async function updateHebrewDates() {
    console.log('🔄 מתחיל תהליך עדכון תאריכים עבריים ב-Airtable...\n');
    
    // בדיקת הגדרות
    if (!validateConfig()) {
        return;
    }
    
    try {
        // יצירת חיבור לAirtable
        console.log('🔗 מתחבר ל-Airtable...');
        const base = new Airtable({ apiKey: config.apiKey }).base(config.baseId);
        const table = base(config.tableName);
        
        console.log(`📋 קורא נתונים מטבלה: ${config.tableName}`);
        
        // קריאת כל הרשומות
        const records = await table.select().all();
        console.log(`📊 נמצאו ${records.length} רשומות\n`);
        
        let updatedCount = 0;
        let skippedCount = 0;
        let errorCount = 0;
        
        console.log('🔄 מתחיל לעבד רשומות...\n');
        
        // עיבוד כל רשומה
        for (let i = 0; i < records.length; i++) {
            const record = records[i];
            const recordId = record.id;
            
            console.log(`⏳ מעבד רשומה ${i + 1}/${records.length} (${recordId})`);
            
            try {
                // קבלת התאריך הלועזי
                const gregorianDate = record.get(config.dateColumnName);
                
                if (!gregorianDate) {
                    console.log(`   ⚠️  אין תאריך לועזי - מדלג`);
                    skippedCount++;
                    continue;
                }
                
                // בדיקה אם כבר יש תאריך עברי
                const existingHebrewDate = record.get(config.hebrewDateColumnName);
                if (existingHebrewDate) {
                    console.log(`   ℹ️  תאריך עברי כבר קיים: ${existingHebrewDate} - מדלג`);
                    skippedCount++;
                    continue;
                }
                
                // המרה לתאריך עברי
                const hebrewDate = convertToHebrewDate(gregorianDate);
                
                if (!hebrewDate) {
                    console.log(`   ❌ שגיאה בהמרת התאריך`);
                    errorCount++;
                    continue;
                }
                
                // עדכון הרשומה
                await table.update(recordId, {
                    [config.hebrewDateColumnName]: hebrewDate
                });
                
                console.log(`   ✅ עודכן: ${gregorianDate} → ${hebrewDate}`);
                updatedCount++;
                
                // המתנה קצרה כדי לא להעמיס על ה-API
                await new Promise(resolve => setTimeout(resolve, 100));
                
            } catch (error) {
                console.error(`   ❌ שגיאה ברשומה ${recordId}:`, error.message);
                errorCount++;
            }
        }
        
        // סיכום
        console.log('\n📊 סיכום התהליך:');
        console.log(`✅ רשומות עודכנו: ${updatedCount}`);
        console.log(`⚠️  רשומות דולגו: ${skippedCount}`);
        console.log(`❌ שגיאות: ${errorCount}`);
        console.log(`📋 סך הכל: ${records.length} רשומות`);
        
        if (updatedCount > 0) {
            console.log('\n🎉 התהליך הושלם בהצלחה!');
        } else {
            console.log('\n🤔 לא בוצעו עדכונים. אולי כל הרשומות כבר מעודכנות?');
        }
        
    } catch (error) {
        console.error('\n❌ שגיאה כללית:', error.message);
        
        if (error.statusCode === 401) {
            console.error('💡 ייתכן שה-API Key שגוי או שפג תוקפו');
        } else if (error.statusCode === 404) {
            console.error('💡 ייתכן שה-Base ID או שם הטבלה שגויים');
        } else if (error.statusCode === 422) {
            console.error('💡 ייתכן ששם העמודה שגוי או שהעמודה לא קיימת');
        }
    }
}

// הרצת התוכנית
if (require.main === module) {
    updateHebrewDates();
}

module.exports = { updateHebrewDates, convertToHebrewDate };
