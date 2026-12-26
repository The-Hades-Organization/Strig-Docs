// The landing's code, as the board shows it: the two hero requests, the hero's grants in the
// three syntaxes (printed by the strig 1.0.2 formatter) and the first program in Rust.
// The policy has one permission on purpose: with a second one that implies the first, an app that
// asks for the broader key would be allowed what this page shows as denied.
// Keep every sample byte-identical to what the released engine accepts.

export const REQUEST_DENY = `// engine and grants come from the policy below
let dave = Subject::user("dave")
    .with_role_in("member", Anchor::new("org", "acme"));
let invoice = Resource::new("document", "d1")
    .within("doc_type", "invoice")
    .within("project", "p1")
    .within("org", "acme");

let decision = engine.decide(
    &Context::new(&grants),
    &Request::new(&dave, "document.export", &invoice),
);
assert!(!decision.is_allowed());`;

export const REQUEST_ALLOW = `// engine and grants come from the policy below
let dave = Subject::user("dave")
    .with_role_in("member", Anchor::new("org", "acme"));
let report = Resource::new("document", "d2")
    .within("doc_type", "report")
    .within("project", "p1")
    .within("org", "acme");

let decision = engine.decide(
    &Context::new(&grants),
    &Request::new(&dave, "document.export", &report),
);
assert!(decision.is_allowed());`;

export const POLICY_RULES = `language rules

kinds doc_type, document, project
broad org

permission document.export on doc_type, document, project

role member

user:dave has role member in org:acme

g1: allow role member to document.export on org in org:acme
g2: deny anyone to document.export on doc_type:invoice`;

export const POLICY_BLOCKS = `language blocks

target_kinds = [doc_type, document, project]
broad_targets = [org]

permission document.export {
  targets = [doc_type, document, project]
}

role member {
}

subject user:dave {
  assign member {
    scope = org:acme
  }
}

grant g1 {
  effect = allow
  subject = role member
  permission = document.export
  target = org
  scope = org:acme
}

grant g2 {
  effect = deny
  subject = anyone
  permission = document.export
  target = doc_type:invoice
}`;

export const POLICY_ACTORS = `language actors

role member
  in org:acme
    allow document.export on org as g1

anyone
  deny document.export on doc_type:invoice as g2

subject user:dave
  role member in org:acme

catalog
  kinds doc_type, document, project
  broad org
  document.export on doc_type, document, project`;

export const FIRST_DECISION = `use strig::{dsl::fs::read_file, Context, Request, Resource};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let policy = read_file("policy.strig")?.policy;
    let engine = policy.engine_spec().build()?;
    let dave = policy.subjects.iter()
        .find(|s| s.id.as_deref() == Some("dave"))
        .expect("dave is in the policy");
    let d1 = Resource::new("document", "d1")
        .within("doc_type", "invoice")
        .within("project", "p1")
        .within("org", "acme");

    let decision = engine.decide(
        &Context::new(&policy.grants),
        &Request::new(dave, "document.export", &d1),
    );
    println!("{:?} {:?}", decision.effect, decision.reason);
    Ok(())
}`;
