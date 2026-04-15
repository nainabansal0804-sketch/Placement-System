/**
 * Badge computation utility
 * Score = (CGPA/10)*40  +  (dsScore/100)*40  +  min(skills, 10)/10*20
 * Elite  >= 85
 * Gold   >= 70
 * Silver >= 55
 * Bronze >= 40
 * null   otherwise
 */
const computeBadge = ({ cgpa = 0, dsScore = 0, skills = [] }) => {
  const cgpaScore  = (Math.min(cgpa,  10) / 10)  * 40;
  const dsScoreNorm= (Math.min(dsScore, 100) / 100) * 40;
  const skillScore = (Math.min(skills.length, 10) / 10) * 20;
  const total = Math.round(cgpaScore + dsScoreNorm + skillScore);

  let badge = null;
  if      (total >= 85) badge = 'Elite';
  else if (total >= 70) badge = 'Gold';
  else if (total >= 55) badge = 'Silver';
  else if (total >= 40) badge = 'Bronze';

  return { badge, badgeScore: total };
};

module.exports = { computeBadge };
