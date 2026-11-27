export interface SemanticNliRequest {
  claimText: string;
  premiseTexts: string[];
  language: 'en' | 'hi';
}

export interface SemanticNliResult {
  status: 'entailed' | 'contradicted' | 'neutral' | 'unavailable';
  confidence?: number;
  modelId?: string;
  note: string;
}

export interface SemanticVerifierAdapter {
  getStatus(): {
    configured: boolean;
    status: 'available' | 'unavailable';
    note: string;
  };
  verifyEntailment(request: SemanticNliRequest): Promise<SemanticNliResult>;
}

/**
 * Interface reserved for an independently hosted multilingual NLI verification model.
 * Currently unconnected: explicitly reports semantic verification as unavailable.
 */
export class MultilingualNliVerifierStub implements SemanticVerifierAdapter {
  getStatus(): {
    configured: boolean;
    status: 'available' | 'unavailable';
    note: string;
  } {
    const endpointConfigured = Boolean(process.env.SEMANTIC_VERIFIER_URL?.trim());
    return {
      configured: endpointConfigured,
      status: 'unavailable',
      note:
        'Independent multilingual NLI semantic verification is unavailable. Only deterministic evidence-ID resolution and safety rules are active.',
    };
  }

  async verifyEntailment(_request: SemanticNliRequest): Promise<SemanticNliResult> {
    return {
      status: 'unavailable',
      note: 'Independent multilingual NLI semantic verification is not yet connected or tested.',
    };
  }
}

export const semanticVerifier: SemanticVerifierAdapter = new MultilingualNliVerifierStub();
