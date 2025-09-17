const { HDate, months } = require('hebcal');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const path = require('path');

// פונקציה לקבלת התאריכים של שלושה החודשים האחרונים
function getLastThreeMonthsDates() {
    const dates = [];
    const today = new Date();
    
    // חישוב התאריך של לפני 3 חודשים
    const threeMonthsAgo = new Date(today);
    threeMonthsAgo.setMonth(today.getMonth() - 3);
    
    // איטרציה על כל יום משלושה חודשים אחורה עד היום
    const currentDate = new Date(threeMonthsAgo);
    
    while (currentDate <= today) {
        // תאריך לועזי
        const gregorianDate = new Date(currentDate);
        const gregorianDateStr = gregorianDate.toLocaleDateString('he-IL', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
        
        // המרה לתאריך עברי
        const hDate = new HDate(gregorianDate);
        const hebrewDateStr = hDate.toString('h');
        
        // הוספת הנתונים למערך
        dates.push({
            date_gregorian: gregorianDateStr,
            date_hebrew: hebrewDateStr,
            day_of_week_hebrew: getDayOfWeekHebrew(gregorianDate.getDay()),
            year_gregorian: gregorianDate.getFullYear(),
            month_gregorian: gregorianDate.getMonth() + 1,
            day_gregorian: gregorianDate.getDate(),
            year_hebrew: hDate.getFullYear(),
            month_hebrew: hDate.getMonthName('h'),
            day_hebrew: hDate.getDate()
        });
        
        // מעבר ליום הבא
        currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dates;
}

// פונקציה לקבלת שם היום בעברית
function getDayOfWeekHebrew(dayNumber) {
    const daysHebrew = [
        'ראשון',   // 0 - ראשון
        'שני',     // 1 - שני  
        'שלישי',   // 2 - שלישי
        'רביעי',   // 3 - רביעי
        'חמישי',   // 4 - חמישי
        'שישי',    // 5 - שישי
        'שבת'      // 6 - שבת
    ];
    return daysHebrew[dayNumber];
}

// פונקציה לייצוא לקובץ CSV
async function exportToCSV(dates) {
    const csvPath = path.join(__dirname, 'hebrew-gregorian-dates.csv');
    
    const csvWriter = createCsvWriter({
        path: csvPath,
        header: [
            { id: 'date_gregorian', title: 'תאריך לועזי' },
            { id: 'date_hebrew', title: 'תאריך עברי' },
            { id: 'day_of_week_hebrew', title: 'יום בשבוע' },
            { id: 'year_gregorian', title: 'שנה לועזית' },
            { id: 'month_gregorian', title: 'חודש לועזי' },
            { id: 'day_gregorian', title: 'יום לועזי' },
            { id: 'year_hebrew', title: 'שנה עברית' },
            { id: 'month_hebrew', title: 'חודש עברי' },
            { id: 'day_hebrew', title: 'יום עברי' }
        ],
        encoding: 'utf8'
    });
    
    try {
        await csvWriter.writeRecords(dates);
        console.log('✅ קובץ CSV נוצר בהצלחה!');
        console.log(`📁 נתיב הקובץ: ${csvPath}`);
        console.log(`📊 סך הכל ${dates.length} תאריכים נוצרו`);
        
        // הצגת דוגמה של התוצאות
        console.log('\n📋 דוגמה מהתוצאות:');
        console.log('תאריך לועזי | תאריך עברי | יום בשבוע');
        console.log('----------------------------------------');
        dates.slice(0, 5).forEach(date => {
            console.log(`${date.date_gregorian} | ${date.date_hebrew} | ${date.day_of_week_hebrew}`);
        });
        if (dates.length > 5) {
            console.log('...');
            dates.slice(-2).forEach(date => {
                console.log(`${date.date_gregorian} | ${date.date_hebrew} | ${date.day_of_week_hebrew}`);
            });
        }
        
    } catch (error) {
        console.error('❌ שגיאה ביצירת קובץ CSV:', error);
    }
}

// הפונקציה הראשית
async function main() {
    console.log('🔄 מתחיל לחשב תאריכים עבריים ולועזיים לשלושה החודשים האחרונים...');
    
    try {
        const dates = getLastThreeMonthsDates();
        await exportToCSV(dates);
    } catch (error) {
        console.error('❌ שגיאה כללית:', error);
    }
}

// הרצת התוכנית
main();
