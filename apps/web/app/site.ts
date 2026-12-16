// Public facts about the foundation. Members' personal details never go here.
export const site = {
  url: "https://mercyforallfoundation.org",
  name: "Mercy For All Foundation",
  legalName: "MERCY FOR ALL FOUNDATION",
  cin: "U88900PN2026NPL263607",
  licence: "196340",
  pan: "AAVCM8927G",
  city: "Kondhwa, Pune, Maharashtra, India",
  email: "info@mercyforallfoundation.org",
  // Add when ready; the site shows "coming soon" until then.
  phone: null as string | null, // e.g. "+91 98765 43210"
  instagram: null as string | null,
  // Optional: a URL that accepts volunteer applications as JSON (the member app will provide one).
  formEndpoint: null as string | null,
  whatsappChannel: "https://whatsapp.com/channel/0029VbEmOVc3QxS9a4r3Ov0Q",
  facebook: "https://www.facebook.com/share/1A5Rud8Bpb/",
  mcaVerify: "https://www.mca.gov.in/content/mca/global/en/mca/master-data/MDS.html",
  // Fill in once the bank account is open; the donate page switches automatically.
  bank: null as null | { name: string; account: string; ifsc: string; branch: string; upi?: string },
  stats: { years: 7, cases: 400, families: 30, areas: 4 },
};
