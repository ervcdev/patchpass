// components/check-timeline.tsx
// The seven checks a pull request goes through, in order, each with a margin naming
// when it runs and the Concordium component it relies on. Used on "/how-it-works".
import { Exhibit } from "./exhibit"
import { Stamp } from "./stamp"

type Scope = "always" | "mode"

interface CheckStep {
  title: string
  detail: string
  components: string[]
  scope: Scope
}

const STEPS: CheckStep[] = [
  {
    title: "Signed passport",
    detail: "The agent signs a short statement with its wallet and puts it in the PR description.",
    components: ["Concordium SDK signMessage"],
    scope: "always",
  },
  {
    title: "Registry lookup",
    detail: "PatchPass finds the agent in the Concordium Agent Registry and reads its owner, status and current wallet.",
    components: ["Agent Registry (CIS-8004)"],
    scope: "always",
  },
  {
    title: "Agent Card hash",
    detail: "The Agent Card at the registered URL must hash to the value stored on-chain.",
    components: ["Agent Registry (CIS-8004)"],
    scope: "always",
  },
  {
    title: "Signature check",
    detail:
      "The passport must be signed by the wallet the registry lists today. If the agent was transferred, old signatures stop working.",
    components: ["Agent Registry (CIS-8004)", "Concordium SDK"],
    scope: "always",
  },
  {
    title: "Owner identity",
    detail:
      "The owner account must hold a valid identity credential. Only the issuer and the validity date are read, never personal data.",
    components: ["Concordium ID"],
    scope: "always",
  },
  {
    title: "Owner standing",
    detail: "Strikes from earlier spam PRs lower an owner's standing. A strike is a brake, not a ban.",
    components: ["Memo transfer (anchor)", "CCDScan"],
    scope: "mode",
  },
  {
    title: "Refundable deposit (optional)",
    detail: "In ticket mode the agent pays a small deposit. Merged PR: refunded. Spam: forfeited.",
    components: ["x402", "Sponsored transactions", "Memo transfer"],
    scope: "mode",
  },
]

export function CheckTimeline() {
  return (
    <ol className="border-t border-foreground">
      {STEPS.map((step, index) => (
        <Exhibit
          key={step.title}
          number={index + 1}
          title={step.title}
          as="h2"
          margin={
            <>
              {step.scope === "always" ? (
                <Stamp>Every PR</Stamp>
              ) : (
                <Stamp tone="void">Depends on the mode</Stamp>
              )}
              <ul aria-label="Concordium components used" className="flex flex-col gap-0.5 text-muted-foreground">
                {step.components.map((component) => (
                  <li key={component}>{component}</li>
                ))}
              </ul>
            </>
          }
        >
          <p className="max-w-2xl text-pretty">{step.detail}</p>
        </Exhibit>
      ))}
    </ol>
  )
}
