import { JobPosting, UserProfile, MatchResult } from '../types';

export function calculateJobMatch(job: JobPosting, profile: UserProfile): MatchResult {
  const userSkillSet = new Set(profile.selectedSkills.map(s => s.toLowerCase().trim()));
  const required = job.requiredSkills;

  if (!required || required.length === 0) {
    return {
      jobId: job.id,
      matchPercentage: 100,
      matchedSkills: [],
      missingSkills: [],
      scoreBreakdown: {
        skillMatchPercentage: 100,
        domainMultiplier: 1.0,
        experienceWeight: 1.0,
      },
    };
  }

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  required.forEach(reqSkill => {
    const reqClean = reqSkill.toLowerCase().trim();
    // Check exact or partial keyword match
    const isMatched = Array.from(userSkillSet).some(uSkill => {
      return (
        uSkill === reqClean ||
        uSkill.includes(reqClean) ||
        reqClean.includes(uSkill) ||
        // Check core skill word stems
        (reqClean.includes('systemverilog') && uSkill.includes('systemverilog')) ||
        (reqClean.includes('verilog') && uSkill.includes('verilog')) ||
        (reqClean.includes('c++') && uSkill.includes('c++')) ||
        (reqClean.includes('python') && uSkill.includes('python')) ||
        (reqClean.includes('rtos') && uSkill.includes('rtos')) ||
        (reqClean.includes('embedded') && uSkill.includes('embedded')) ||
        (reqClean.includes('pcb') && uSkill.includes('pcb')) ||
        (reqClean.includes('react') && uSkill.includes('react')) ||
        (reqClean.includes('docker') && uSkill.includes('docker')) ||
        (reqClean.includes('pytorch') && uSkill.includes('pytorch'))
      );
    });

    if (isMatched) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  const rawPercentage = (matchedSkills.length / required.length) * 100;

  // Domain alignment modifier
  let domainMultiplier = 1.0;
  if (profile.domain !== 'BOTH') {
    if (profile.domain === 'ECE' && job.domain === 'IT') domainMultiplier = 0.85;
    if (profile.domain === 'IT' && job.domain === 'ECE') domainMultiplier = 0.85;
  }

  // Calculate final score
  const finalPercentage = Math.min(100, Math.max(10, Math.round(rawPercentage * domainMultiplier)));

  return {
    jobId: job.id,
    matchPercentage: finalPercentage,
    matchedSkills,
    missingSkills,
    scoreBreakdown: {
      skillMatchPercentage: Math.round(rawPercentage),
      domainMultiplier,
      experienceWeight: 1.0,
    },
  };
}

export function sortJobsByMatch(jobs: JobPosting[], profile: UserProfile): (JobPosting & { matchResult: MatchResult })[] {
  return jobs
    .map(job => {
      const matchResult = calculateJobMatch(job, profile);
      return {
        ...job,
        matchScore: matchResult.matchPercentage,
        matchedSkills: matchResult.matchedSkills,
        missingSkills: matchResult.missingSkills,
        matchResult,
      };
    })
    .sort((a, b) => b.matchResult.matchPercentage - a.matchResult.matchPercentage);
}
