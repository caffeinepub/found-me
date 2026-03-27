import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface DomainAnalysis {
    domain: string;
    score: bigint;
    timestamp: Time;
}
export interface UserProfile {
    name: string;
}
export interface http_header {
    value: string;
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    /**
     * / Get the current caller's user profile.
     */
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    /**
     * / Retrieve all domain analysis data for the current user.
     */
    getUserDomains(): Promise<Array<DomainAnalysis>>;
    /**
     * / Retrieve all domain analysis data for a specific user (admin only).
     */
    getUserDomainsExplicit(user: Principal): Promise<Array<DomainAnalysis>>;
    /**
     * / Get a specific user's profile.
     */
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    /**
     * / Save the current caller's user profile.
     */
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    /**
     * / Save domain analysis data for the current user.
     */
    saveDomainAnalysis(analysis: DomainAnalysis): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    /**
     * / Verify if a domain is reachable by performing an HTTP GET request.
     */
    verifyDomain(domain: string): Promise<boolean>;
    /**
     * / Verify if a domain is reachable by performing an HTTP GET request. Safe for repeated calls without side effects.
     */
    verifyDomainQuery(domain: string): Promise<void>;
}
