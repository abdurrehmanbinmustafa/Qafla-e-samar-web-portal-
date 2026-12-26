export interface VerificationEmailService {
  sendVerification(email: string, token: string): Promise<void>;
}

export class MockVerificationEmailService implements VerificationEmailService {
  async sendVerification(_email: string, _token: string) {
    // Delivery is intentionally deferred to the backend email-provider phase.
  }
}
