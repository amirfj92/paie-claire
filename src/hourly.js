const finite=Number.isFinite;
export function hourlyBreakdown(v){
 const hours=finite(v.hours)&&v.hours>0?v.hours:null;
 const rate=finite(v.gross)&&v.gross>0&&finite(v.employee)&&v.employee>=0&&v.employee<=v.gross?v.employee/v.gross:null;
 const average=(k)=>hours&&finite(v[k])?v[k]/hours:null;
 const contract=finite(v.hourly)&&v.hourly>0?v.hourly:null;
 return {hours,rate,contract,gross:average('gross'),netBefore:average('before'),netAfter:average('after'),
  netWithoutAdjustments:hours&&finite(v.before)&&finite(v.adjustments)?(v.before-v.adjustments)/hours:null,
  estimatedContractNet:contract&&rate!==null?contract*(1-rate):null};
}
// Pure arithmetic, not a payroll rules engine: the percentage is supplied by the user.
export function convertSalary({amount,direction,period,hours,rate}){
 if(!finite(amount)||amount<0||!finite(hours)||hours<=0||!finite(rate)||rate<0||rate>=100||!['gross','net'].includes(direction)||!['hour','month','year'].includes(period))return null;
 const multiplier=period==='hour'?hours:period==='year'?1/12:1;
 const factor=1-rate/100;
 const gross=direction==='gross'?amount*multiplier:amount*multiplier/factor;
 const net=gross*factor;
 if(!finite(gross)||!finite(net))return null;
 return {gross:{hour:gross/hours,month:gross,year:gross*12},net:{hour:net/hours,month:net,year:net*12}};
}
export function overtime({hourly,hours,bonus,rate}){
 if(!finite(hourly)||hourly<0||!finite(hours)||hours<0||!finite(bonus)||bonus<0||!finite(rate)||rate<0||rate>=100)return null;
 const grossHourly=hourly*(1+bonus/100),gross=grossHourly*hours;
 if(!finite(gross))return null;
 return {grossHourly,gross,net:gross*(1-rate/100)};
}
