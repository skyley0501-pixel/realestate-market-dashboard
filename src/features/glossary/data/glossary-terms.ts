import type { GlossaryCategory, GlossaryTerm } from "../domain/glossary-term";
import { CONDOMINIUM_TERMS } from "./terms/condominium";
import { CONTRACT_TERMS } from "./terms/contract";
import { FINANCE_TERMS } from "./terms/finance";
import { LAND_BUILDING_TERMS } from "./terms/land-building";
import { RENTAL_TERMS } from "./terms/rental";
import { SALES_TERMS } from "./terms/sales";
import { TAX_INHERITANCE_TERMS } from "./terms/tax-inheritance";

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  { id: "sales", label: "営業・勧誘の手口", description: "契約を急がせる説明や、問題になりやすい取引の形。", terms: SALES_TERMS },
  { id: "contract", label: "売買契約・仲介", description: "不動産会社への依頼から契約、引渡し後の責任まで。", terms: CONTRACT_TERMS },
  { id: "rental", label: "賃貸", description: "部屋を借りる人・貸す人に関わる決まり。", terms: RENTAL_TERMS },
  { id: "land-building", label: "土地・建物の決まり", description: "建てられる建物の制限や、道路・境界・借地の問題。", terms: LAND_BUILDING_TERMS },
  { id: "condominium", label: "マンション", description: "共同で所有し、管理していくための決まり。", terms: CONDOMINIUM_TERMS },
  { id: "finance", label: "住宅ローン・投資", description: "お金の借り方と、担保や利回りの考え方。", terms: FINANCE_TERMS },
  { id: "tax-inheritance", label: "相続・登記・税金", description: "受け継ぐとき、持っているとき、売るときの手続きと税金。", terms: TAX_INHERITANCE_TERMS },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = GLOSSARY_CATEGORIES.flatMap((category) => category.terms);

export function findGlossaryTerm(slug: string): GlossaryTerm | undefined {
  return GLOSSARY_TERMS.find((term) => term.slug === slug);
}
