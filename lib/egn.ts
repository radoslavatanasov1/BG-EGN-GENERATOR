// EGN Weights for checksum calculation
const EGN_WEIGHTS = [2, 4, 8, 5, 10, 9, 7, 3, 6];

// Bulgarian regions with their last numbers
export const EGN_REGIONS: Record<string, number> = {
  "Благоевград": 43,      // 000 to 043
  "Бургас": 93,           // 044 to 093
  "Варна": 139,           // 094 to 139
  "Велико Търново": 169,  // 140 to 169
  "Видин": 183,           // 170 to 183
  "Враца": 217,           // 184 to 217
  "Габрово": 233,         // 218 to 233
  "Кърджали": 281,        // 234 to 281
  "Кюстендил": 301,       // 282 to 301
  "Ловеч": 319,           // 302 to 319
  "Монтана": 341,         // 320 to 341
  "Пазарджик": 377,       // 342 to 377
  "Перник": 395,          // 378 to 395
  "Плевен": 435,          // 396 to 435
  "Пловдив": 501,         // 436 to 501
  "Разград": 527,         // 502 to 527
  "Русе": 555,            // 528 to 555
  "Силистра": 575,        // 556 to 575
  "Сливен": 601,          // 576 to 601
  "Смолян": 623,          // 602 to 623
  "София - град": 721,    // 624 to 721
  "София - окръг": 751,   // 722 to 751
  "Стара Загора": 789,    // 752 to 789
  "Добрич (Толбухин)": 821, // 790 to 821
  "Търговище": 843,       // 822 to 843
  "Хасково": 871,         // 844 to 871
  "Шумен": 903,           // 872 to 903
  "Ямбол": 925,           // 904 to 925
  "Друг/Неизвестен": 999, // 926 to 999
};

// Bulgarian months
const MONTHS_BG: Record<number, string> = {
  1: "януари", 2: "февруари", 3: "март", 4: "април",
  5: "май", 6: "юни", 7: "юли", 8: "август", 9: "септември",
  10: "октомври", 11: "ноември", 12: "декември"
};

// Helper function to check if date is valid
function isValidDate(day: number, month: number, year: number): boolean {
  const date = new Date(year, month - 1, day);
  return date.getDate() === day && 
         date.getMonth() === month - 1 && 
         date.getFullYear() === year;
}

// Check if EGN is valid
export function egnValid(egn: string): boolean {
  if (egn.length !== 10) return false;
  
  const year = parseInt(egn.substring(0, 2));
  const month = parseInt(egn.substring(2, 4));
  const day = parseInt(egn.substring(4, 6));
  
  let fullYear: number;
  let adjustedMonth: number;
  
  if (month > 40) {
    fullYear = year + 2000;
    adjustedMonth = month - 40;
  } else if (month > 20) {
    fullYear = year + 1800;
    adjustedMonth = month - 20;
  } else {
    fullYear = year + 1900;
    adjustedMonth = month;
  }
  
  if (!isValidDate(day, adjustedMonth, fullYear)) return false;
  
  const checksum = parseInt(egn.substring(9, 10));
  let egnsum = 0;
  
  for (let i = 0; i < 9; i++) {
    egnsum += parseInt(egn.substring(i, i + 1)) * EGN_WEIGHTS[i];
  }
  
  let validChecksum = egnsum % 11;
  if (validChecksum === 10) validChecksum = 0;
  
  return checksum === validChecksum;
}

// Parse EGN and return information
export function egnParse(egn: string): EGNInfo | false {
  if (!egnValid(egn)) return false;
  
  const year = parseInt(egn.substring(0, 2));
  const month = parseInt(egn.substring(2, 4));
  const day = parseInt(egn.substring(4, 6));
  
  let fullYear: number;
  let adjustedMonth: number;
  
  if (month > 40) {
    fullYear = year + 2000;
    adjustedMonth = month - 40;
  } else if (month > 20) {
    fullYear = year + 1800;
    adjustedMonth = month - 20;
  } else {
    fullYear = year + 1900;
    adjustedMonth = month;
  }
  
  const region = parseInt(egn.substring(6, 9));
  const sex = parseInt(egn.substring(8, 9)) % 2;
  
  // Find region name
  let regionName = "Друг/Неизвестен";
  let firstRegionNum = 0;
  
  for (const [name, lastNum] of Object.entries(EGN_REGIONS)) {
    if (region >= firstRegionNum && region <= lastNum) {
      regionName = name;
      break;
    }
    firstRegionNum = lastNum + 1;
  }
  
  // Calculate birth number
  let birthNumber: number;
  if (sex === 1 && (region % 2 !== 0)) {
    birthNumber = (region - firstRegionNum) / 2 + 1;
  } else if (sex === 0 && (region % 2 === 0)) {
    birthNumber = (region - firstRegionNum) / 2 + 1;
  } else {
    birthNumber = (region - firstRegionNum) / 2 + 1;
  }
  
  return {
    egn,
    year: fullYear,
    month: adjustedMonth,
    day,
    birthdayText: `${day} ${MONTHS_BG[adjustedMonth]} ${fullYear} г.`,
    regionNum: region,
    regionText: regionName,
    sex: sex === 1 ? "жена" : "мъж",
    birthNumber: Math.floor(birthNumber)
  };
}

// Generate EGN information text
export function egnInfo(egn: string): string {
  if (!egnValid(egn)) {
    return `${egn} невалиден ЕГН`;
  }
  
  const data = egnParse(egn);
  if (!data) return `${egn} невалиден ЕГН`;
  
  let result = `${egn} е ЕГН на ${data.sex}, роден${data.sex === "жена" ? "а" : ""} на ${data.birthdayText} в регион ${data.regionText} `;
  
  if (data.birthNumber > 1) {
    result += `като преди ${data.sex === "жена" ? "нея" : "него"} `;
    if (data.birthNumber - 1 > 1) {
      result += `в този ден и регион са се родили ${data.birthNumber - 1} ${data.sex === "жена" ? "момичета" : "момчета"}`;
    } else {
      result += `в този ден и регион се е родило 1 ${data.sex === "жена" ? "момиче" : "момче"}`;
    }
  } else {
    result += `като е ${data.sex === "жена" ? "била" : "бил"} първото ${data.sex === "жена" ? "момиче" : "момче"} родено в този ден и регион`;
  }
  
  return result;
}

// Generate EGN
export function egnGenerate(
  day: number = 0,
  month: number = 0,
  year: number = 0,
  sex: number = 0,
  region: number | false = false
): string | false {
  const dayLimit = day > 0 ? Math.min(day, 31) : (day < 0 ? 0 : day);
  const monthLimit = month > 0 ? Math.min(month, 12) : (month < 0 ? 0 : month);
  const yearLimit = year > 1799 ? Math.min(year, 2099) : (year === 0 ? year : 1800);
  
  let iter = 0;
  let gday: number, gmonth: number, gyear: number;
  
  do {
    gday = dayLimit ? dayLimit : Math.floor(Math.random() * 31) + 1;
    gmonth = monthLimit ? monthLimit : Math.floor(Math.random() * 12) + 1;
    gyear = yearLimit ? yearLimit : Math.floor(Math.random() * 111) + 1900;
    iter++;
  } while (!isValidDate(gday, gmonth, gyear) && iter < 3);
  
  if (iter > 3) return false;
  
  const cent = gyear - (gyear % 100);
  let adjustedMonth = gmonth;
  
  // Fixes for other centuries
  if (cent === 1800) adjustedMonth += 20;
  else if (cent === 2000) adjustedMonth += 40;
  
  // Generate region/sex
  let gregion: number;
  if (region === false) {
    gregion = Math.floor(Math.random() * 1000);
  } else {
    // Find the region range
    let firstRegionNum = 0;
    let lastRegionNum = 0;
    
    for (const [name, lastNum] of Object.entries(EGN_REGIONS)) {
      if (lastNum === region) {
        lastRegionNum = lastNum;
        break;
      }
      firstRegionNum = lastNum + 1;
    }
    
    if (lastRegionNum === 0) return false;
    
    gregion = Math.floor(Math.random() * (lastRegionNum - firstRegionNum + 1)) + firstRegionNum;
  }
  
  // Make it odd for female
  if (sex === 1 && (gregion % 2 !== 0)) gregion--;
  // Make it even for male
  if (sex === 2 && (gregion % 2 === 0)) gregion++;
  
  // Create EGN
  const yearStr = String(gyear - cent).padStart(2, '0');
  const monthStr = String(adjustedMonth).padStart(2, '0');
  const dayStr = String(gday).padStart(2, '0');
  const regionStr = String(gregion).padStart(3, '0');
  
  const egn = yearStr + monthStr + dayStr + regionStr;
  
  // Calculate checksum
  let egnsum = 0;
  for (let i = 0; i < 9; i++) {
    egnsum += parseInt(egn.substring(i, i + 1)) * EGN_WEIGHTS[i];
  }
  
  let validChecksum = egnsum % 11;
  if (validChecksum === 10) validChecksum = 0;
  
  return egn + validChecksum;
}

// Types
export interface EGNInfo {
  egn: string;
  year: number;
  month: number;
  day: number;
  birthdayText: string;
  regionNum: number;
  regionText: string;
  sex: string;
  birthNumber: number;
}

export interface EGNGenerationParams {
  day?: number;
  month?: number;
  year?: number;
  sex?: number;
  region?: number;
  count?: number;
} 