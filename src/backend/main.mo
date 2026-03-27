import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Migration "migration";
import Principal "mo:core/Principal";
import OutCall "http-outcalls/outcall";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

(with migration = Migration.run)
actor {
  // Persistent state
  let domainAnalysis : Map.Map<Principal, List.List<DomainAnalysis>> = Map.empty();
  let userProfiles : Map.Map<Principal, UserProfile> = Map.empty();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type DomainAnalysis = {
    domain : Text;
    score : Nat;
    timestamp : Time.Time;
  };

  public type UserProfile = {
    name : Text;
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  /// Verify if a domain is reachable by performing an HTTP GET request.
  public shared ({ caller }) func verifyDomain(domain : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can verify domains");
    };
    let url = "https://" # domain;
    let result = await OutCall.httpGetRequest(url, [], transform);
    result.size() > 0;
  };

  /// Verify if a domain is reachable by performing an HTTP GET request. Safe for repeated calls without side effects.
  public query ({ caller }) func verifyDomainQuery(domain : Text) : async () {
    Runtime.trap("Repeat domain verification with shared or update message, as it can not be accomplished on faulty subnet from query call.");
  };

  /// Save domain analysis data for the current user.
  public shared ({ caller }) func saveDomainAnalysis(analysis : DomainAnalysis) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save domain analysis");
    };
    let userList = switch (domainAnalysis.get(caller)) {
      case (null) { List.empty<DomainAnalysis>() };
      case (?existingList) { existingList };
    };
    userList.add(analysis);
    domainAnalysis.add(caller, userList);
  };

  /// Retrieve all domain analysis data for the current user.
  public query ({ caller }) func getUserDomains() : async [DomainAnalysis] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can fetch their domain analyses");
    };
    switch (domainAnalysis.get(caller)) {
      case (null) { [] };
      case (?list) {
        list.reverse().toArray();
      };
    };
  };

  /// Retrieve all domain analysis data for a specific user (admin only).
  public query ({ caller }) func getUserDomainsExplicit(user : Principal) : async [DomainAnalysis] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can look up other users' domain analyses");
    };
    switch (domainAnalysis.get(user)) {
      case (null) { [] };
      case (?list) {
        list.reverse().toArray();
      };
    };
  };

  /// Get the current caller's user profile.
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  /// Get a specific user's profile.
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  /// Save the current caller's user profile.
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };
};
