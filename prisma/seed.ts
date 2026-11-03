import { PrismaClient, VipTier } from "@prisma/client";
const prisma=new PrismaClient();
const countries=[
["United States","US","+1"],["United Kingdom","GB","+44"],["India","IN","+91"],["Canada","CA","+1"],["Australia","AU","+61"],["Germany","DE","+49"],["France","FR","+33"],["Italy","IT","+39"],["Spain","ES","+34"],["Japan","JP","+81"],["South Korea","KR","+82"],["Singapore","SG","+65"],["UAE","AE","+971"],["Saudi Arabia","SA","+966"],["Qatar","QA","+974"],["Kuwait","KW","+965"],["Turkey","TR","+90"],["Brazil","BR","+55"],["Mexico","MX","+52"],["Argentina","AR","+54"],["South Africa","ZA","+27"],["Nigeria","NG","+234"],["Egypt","EG","+20"],["Morocco","MA","+212"],["Indonesia","ID","+62"],["Malaysia","MY","+60"],["Thailand","TH","+66"],["Vietnam","VN","+84"],["Philippines","PH","+63"],["Pakistan","PK","+92"],["Bangladesh","BD","+880"],["Sri Lanka","LK","+94"],["Nepal","NP","+977"],["Netherlands","NL","+31"],["Switzerland","CH","+41"],["Sweden","SE","+46"],["Norway","NO","+47"],["Denmark","DK","+45"],["New Zealand","NZ","+64"],["Ireland","IE","+353"]
] as const;
const tiers:VipTier[]=["STANDARD_VIP","SILVER_VIP","GOLD_VIP","DIAMOND_VIP","ULTRA_VIP"];
const prices=[9900,24900,49900,99900,249900];
function demoPattern(iso:string,i:number) {
 // Masked or fictional reserved-style strings. These are identifiers for UI testing, not actual routable numbers.
 const samples:Record<string,string[]> = {
  US:["+1 202-555-01XX","+1 202-555-02XX","+1 212-555-03XX","+1 415-555-04XX"],
  GB:["+44 7700 900XXX","+44 7700 901XXX","+44 7700 902XXX"],
  IN:["+91 98XXX 12XXX","+91 97XXX 45XXX","+91 99XXX 78XXX"],
  CA:["+1 416-555-01XX","+1 604-555-02XX","+1 514-555-03XX"],
  AU:["+61 490 000 XXX","+61 490 111 XXX","+61 490 222 XXX"]
 };
 const arr=samples[iso];
 if(arr) return arr[i%arr.length].replace(/X+/g, match => `${String(i).padStart(Math.max(2, match.length - 1), "0")}X`);
 return `DEMO ${iso} · ${String(i+1).padStart(2,"0")} · XX-XXXX`;
}
async function main(){
 for(const [name,iso2,dialCode] of countries) {
  const country=await prisma.country.upsert({where:{iso2},update:{name,dialCode,enabled:true},create:{name,iso2,dialCode}});
  for(let i=0;i<10;i++){
   const tier=tiers[i%tiers.length];
   const displayId=demoPattern(iso2,i);
   await prisma.product.upsert({
    where:{countryId_displayId:{countryId:country.id,displayId}},
    update:{tier,description:`Fictional ${tier.replaceAll("_"," ")} catalog item for interface testing. Not callable and not OTP-capable.`,priceCents:prices[i%prices.length],currency:"USD",status:"AVAILABLE",isDemo:true},
    create:{countryId:country.id,displayId,tier,description:`Fictional ${tier.replaceAll("_"," ")} catalog item for interface testing. Not callable and not OTP-capable.`,priceCents:prices[i%prices.length],currency:"USD",status:"AVAILABLE",isDemo:true}
   });
  }
 }
 await prisma.siteSettings.upsert({where:{id:1},update:{demoMode:true},create:{id:1,siteName:"Global VIP",currency:"USD",demoMode:true,paymentInstructions:"DEMO ONLY: No money is collected. Submit a test reference to preview the review workflow."}});
 console.log(`Seeded ${countries.length} countries and ${countries.length*10} demo products.`);
}
main().finally(()=>prisma.$disconnect());
