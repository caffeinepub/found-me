import Map "mo:core/Map";
import List "mo:core/List";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import Time "mo:core/Time";

module {
  type DomainAnalysis = {
    domain : Text;
    score : Nat;
    timestamp : Time.Time;
  };

  type UserProfile = {
    name : Text;
  };

  type IList = List.List<DomainAnalysis>;

  type NewActor = {
    domainAnalysis : Map.Map<Principal, IList>;
    userProfiles : Map.Map<Principal, UserProfile>;
    accessControlState : AccessControl.AccessControlState;
  };

  public func run(_old : {}) : NewActor {
    {
      domainAnalysis = Map.empty<Principal, IList>();
      userProfiles = Map.empty<Principal, UserProfile>();
      accessControlState = AccessControl.initState();
    };
  };
};
