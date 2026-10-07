export const NEPAL_DISTRICTS: string[] = [
  "Achham",
  "Arghakhanchi",
  "Baglung",
  "Baitadi",
  "Bajhang",
  "Bajura",
  "Banke",
  "Bardiya",
  "Bhaktapur",
  "Bhojpur",
  "Chitwan",
  "Dadeldhura",
  "Dailekh",
  "Dang",
  "Darchula",
  "Dhading",
  "Dhankuta",
  "Dhanusha",
  "Dolakha",
  "Dolpa",
  "Doti",
  "Gorkha",
  "Gulmi",
  "Humla",
  "Ilam",
  "Jajarkot",
  "Jhapa",
  "Jumla",
  "Kailali",
  "Kalikot",
  "Kanchanpur",
  "Kapilvastu",
  "Kaski",
  "Kathmandu",
  "Kavrepalanchok",
  "Khotang",
  "Lalitpur",
  "Lamjung",
  "Mahottari",
  "Makwanpur",
  "Manang",
  "Morang",
  "Mugu",
  "Mustang",
  "Myagdi",
  "Nawalpur",
  "Nuwakot",
  "Okhaldhunga",
  "Palpa",
  "Panchthar",
  "Parasi",
  "Parbat",
  "Parsa",
  "Pyuthan",
  "Ramechhap",
  "Rasuwa",
  "Rautahat",
  "Rolpa",
  "Rukum East",
  "Rukum West",
  "Rupandehi",
  "Salyan",
  "Sankhuwasabha",
  "Saptari",
  "Sarlahi",
  "Sindhuli",
  "Sindhupalchok",
  "Siraha",
  "Solukhumbu",
  "Sunsari",
  "Surkhet",
  "Syangja",
  "Tanahun",
  "Taplejung",
  "Terhathum",
  "Udayapur",
];

export const KATHMANDU_VALLEY_DISTRICTS = ["Kathmandu", "Lalitpur", "Bhaktapur"];

export function isInsideValleyDistrict(district: string): boolean {
  return KATHMANDU_VALLEY_DISTRICTS.includes(district);
}

export type DistrictCharges = Record<string, { charge: number; enabled: boolean; cod?: boolean }>;

/** Charge and availability for a district. Districts not configured by the admin are enabled at Rs. 0. */
export function getDistrictRate(
  charges: unknown,
  district: string
): { charge: number; enabled: boolean; cod: boolean } {
  const entry = (charges as DistrictCharges | null | undefined)?.[district];
  return {
    charge: Number(entry?.charge) > 0 ? Number(entry!.charge) : 0,
    enabled: entry?.enabled !== false,
    // Not configured yet: COD only inside Kathmandu Valley (the previous behaviour).
    cod: typeof entry?.cod === "boolean" ? entry.cod : isInsideValleyDistrict(district),
  };
}
