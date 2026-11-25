export function validateThresholds({
  isStaticBinary,
  isHum,
  humCritLow,
  humWarnLow,
  humNormal,
  humWarnHigh,
  humCritHigh,
  isDoor,
  doorWarnVal,
  isVib,
  vibCritVal,
  isTemp,
  tempNormalMin,
  tempWarnVal,
  tempCritVal,
}) {
  if (isStaticBinary) return null;

  if (isHum) {
    if (!humCritLow || !humWarnLow || !humNormal || !humWarnHigh || !humCritHigh) {
      return 'Semua kolom batas threshold kelembapan wajib diisi angka.';
    }
    const cL = Number(humCritLow);
    const wL = Number(humWarnLow);
    const n = Number(humNormal);
    const wH = Number(humWarnHigh);
    const cH = Number(humCritHigh);

    if ([cL, wL, n, wH, cH].some((val) => isNaN(val) || val < 0 || val > 100)) {
      return 'Nilai kelembapan harus berupa angka antara 0% sampai 100%.';
    }
    if (cL >= wL) {
      return `Batas kritis bawah (${cL}%) harus lebih kecil dari batas peringatan bawah (${wL}%).`;
    }
    if (wL >= n) {
      return `Batas peringatan bawah (${wL}%) harus lebih kecil dari nilai normal (${n}%).`;
    }
    if (n >= wH) {
      return `Nilai normal (${n}%) harus lebih kecil dari batas peringatan atas (${wH}%).`;
    }
    if (wH >= cH) {
      return `Batas peringatan atas (${wH}%) harus lebih kecil dari batas kritis atas (${cH}%).`;
    }
    return null;
  }

  if (isDoor) {
    if (!doorWarnVal) {
      return 'Batas waktu peringatan pintu terbuka wajib diisi angka.';
    }
    const val = Number(doorWarnVal);
    if (isNaN(val) || val < 1 || val > 120) {
      return 'Batas waktu peringatan pintu harus antara 1 sampai 120 menit.';
    }
    return null;
  }

  if (isVib) {
    if (!vibCritVal) {
      return 'Batas durasi getaran kritis wajib diisi angka.';
    }
    const val = Number(vibCritVal);
    if (isNaN(val) || val < 1 || val > 60) {
      return 'Batas durasi getaran kritis harus antara 1 sampai 60 detik.';
    }
    return null;
  }

  if (isTemp) {
    if (!tempNormalMin || !tempWarnVal || !tempCritVal) {
      return 'Semua kolom batas suhu wajib diisi angka.';
    }
    const nMin = Number(tempNormalMin);
    const w = Number(tempWarnVal);
    const c = Number(tempCritVal);

    if ([nMin, w, c].some((val) => isNaN(val) || val < 0 || val > 60)) {
      return 'Nilai suhu ruang server harus berada di rentang wajar (0°C – 60°C).';
    }
    if (nMin >= w) {
      return `Suhu normal minimum (${nMin}°C) harus lebih rendah dari batas peringatan (${w}°C).`;
    }
    if (w >= c) {
      return `Suhu peringatan (${w}°C) harus lebih rendah dari batas kritis (${c}°C).`;
    }
    return null;
  }

  return null;
}
