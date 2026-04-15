/**
 * ML Matching Engine — server-side
 * Uses cosine similarity on TF-IDF style skill vectors + weighted feature matching
 * No external ML library required — pure math.
 *
 * Feature vector per student:
 *   [cgpa_norm, dsScore_norm, skill_1...skill_N (binary), batch_norm]
 *
 * Algorithm:
 *   1. Build vocabulary of all skills across candidate pool
 *   2. Encode each student as a normalised feature vector
 *   3. Compute cosine similarity between query student and each candidate
 *   4. Weight: skills 50%, CGPA 30%, DS score 20%
 *   5. Return top-k ranked matches with similarity scores
 */

class MLMatcher {
  constructor(candidates) {
    this.candidates = candidates;
    this.vocabulary = this._buildVocabulary(candidates);
  }

  _buildVocabulary(candidates) {
    const vocab = new Set();
    candidates.forEach(c => (c.skills || []).forEach(s => vocab.add(s.toLowerCase().trim())));
    return Array.from(vocab).sort();
  }

  _skillVector(skills = []) {
    const lowerSkills = skills.map(s => s.toLowerCase().trim());
    return this.vocabulary.map(v => lowerSkills.includes(v) ? 1 : 0);
  }

  _normalize(vec) {
    const mag = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
    if (mag === 0) return vec;
    return vec.map(v => v / mag);
  }

  _cosineSimilarity(a, b) {
    if (a.length !== b.length) return 0;
    const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
    const magA = Math.sqrt(a.reduce((s, v) => s + v * v, 0));
    const magB = Math.sqrt(b.reduce((s, v) => s + v * v, 0));
    if (magA === 0 || magB === 0) return 0;
    return dot / (magA * magB);
  }

  _featureVector(student) {
    const cgpaNorm    = (student.cgpa    || 0) / 10;
    const dsNorm      = (student.dsScore || 0) / 100;
    const skillVec    = this._normalize(this._skillVector(student.skills));
    return { cgpaNorm, dsNorm, skillVec };
  }

  match(queryStudent, topK = 1) {
    const query = this._featureVector(queryStudent);

    const scored = this.candidates.map(candidate => {
      const c = this._featureVector(candidate);

      // Cosine similarity on skill vectors (50% weight)
      const skillSim  = this._cosineSimilarity(query.skillVec, c.skillVec);

      // Gaussian proximity on CGPA — peaks at 0 diff, decays with sigma=2 (30% weight)
      const cgpaDiff  = Math.abs(query.cgpaNorm - c.cgpaNorm);
      const cgpaSim   = Math.exp(-(cgpaDiff * cgpaDiff) / (2 * 0.04)); // sigma=0.2 normalised

      // Gaussian proximity on DS score (20% weight)
      const dsDiff    = Math.abs(query.dsNorm - c.dsNorm);
      const dsSim     = Math.exp(-(dsDiff * dsDiff) / (2 * 0.04));

      const composite = 0.50 * skillSim + 0.30 * cgpaSim + 0.20 * dsSim;

      // Shared skills (human-readable context)
      const sharedSkills = (queryStudent.skills || []).filter(s =>
        (candidate.skills || []).map(x => x.toLowerCase()).includes(s.toLowerCase())
      );

      return {
        candidate,
        score:       parseFloat(composite.toFixed(4)),
        skillSim:    parseFloat(skillSim.toFixed(3)),
        cgpaSim:     parseFloat(cgpaSim.toFixed(3)),
        dsSim:       parseFloat(dsSim.toFixed(3)),
        sharedSkills,
        skillOverlap: sharedSkills.length,
      };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}

module.exports = MLMatcher;
