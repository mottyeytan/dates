// הגדרות חיבור ל-Airtable
// אתה צריך למלא את הפרטים הבאים מחשבון ה-Airtable שלך

module.exports = {
    // Personal Access Token של Airtable
    // אפשר לקבל מ: https://airtable.com/create/tokens
    apiKey: 'YOUR_AIRTABLE_API_KEY_HERE',
    
    // Base ID של הטבלה שלך
    // אפשר למצוא ב-URL של הבסיס או בדוקומנטציה של ה-API
    baseId: 'YOUR_BASE_ID_HERE',
    
    // שם הטבלה בתוך הבסיס
    tableName: 'YOUR_TABLE_NAME_HERE',
    
    // שם העמודה שמכילה את התאריכים הלועזיים
    dateColumnName: 'Date', // החלף בשם העמודה האמיתי
    
    // שם העמודה שבה תרצה לשמור את התאריך העברי
    hebrewDateColumnName: 'Hebrew Date' // שם עמודה חדשה או קיימת
};
