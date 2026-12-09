export const CURRENCY_CAP=1000000;
export function creditCurrency(save,amount){
 const before=Number.isSafeInteger(save.currency)?Math.max(0,Math.min(CURRENCY_CAP,save.currency)):0;
 const grant=Number.isSafeInteger(amount)&&amount>0?amount:0;
 save.currency=before+Math.min(CURRENCY_CAP-before,grant);return save.currency-before;
}
