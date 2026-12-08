## Abstract

Language-model agents that keep training on each other's messages develop group-specific output distributions, which we call accents. We ask whether these can serve as a membership check. Each agent is the same 4-bit Inkling 2 Mini, a small open-weight model, with its own LoRA adapter. Agents fine-tune on their swarm-mates' messages under a KL anchor to the base model. In gossip swarms they also average adapters within the swarm; in words-only swarms they do not. A border check compares next-token distributions on 16 neutral prompts.

(1) With gossip, every agent is placed in its own swarm at every check (3 of 3 seeds), two swarms with identical topics end 9.0–16.5 times farther apart than two members of one swarm, and held-out loss moves by at most 0.015 nats. (2) A newcomer who joins is admitted within two rounds; an eavesdropper, a listener and a stolen copy of a member's weights are refused. (3) A member that secretly learns from a rival swarm is flagged after one round. (4) In words-only swarms, accents still form and stolen copies still go stale, but a listener gets in. (5) A linear model of the training dynamics reproduces the direction, though not the size, of all four results, and predicts that separation falls with cross-talk ε as 1 + 1/(n(β + 2ε)), the form of Wright's island model.

## 1. Introduction

In the tavern scene of *Inglourious Basterds*, Lieutenant Hicox, a British officer passing as German, orders three glasses with his index, middle and ring fingers. A German would use thumb, index and middle, and the Gestapo's Major Hellström notices. Hicox's papers were in order. What gave him away was a habit learned only by growing up in the group.

<img src="assets/tavern_three_fingers.jpg" alt="Hellström watches through Hicox's raised index, middle and ring fingers in the tavern scene of Inglourious Basterds">

**Figure 1.** Hicox's "three" gives him away to Hellström. Still from *Inglourious Basterds* (Quentin Tarantino; Universal Pictures and The Weinstein Company, 2009).

Authentication between agents rests on credentials: keys, tokens, signed IDs. A stolen credential works for whoever holds it, and a compromised agent with a valid credential looks like an honest one. Human groups also use evidence that is acquired by belonging rather than issued, such as accent and habit.

Agents trained together develop their own protocols (Lazaridou and Baroni 2020), LLM populations converge on shared conventions in context (Ashery et al. 2025), and people who talk to each other converge while isolated groups drift into dialects (Giles et al. 1991). So a group of agents that keeps training on its own traffic should develop a recognisable output distribution as a side effect: a group marker that nobody issues, that changes over time, and that shifts when a member starts learning from another group.

We build such swarms from LoRA agents on one small model, test who passes a challenge-response border check, and explain the results with a linear model of the training dynamics. The obvious weakness is that the accent is public, so a listener should be able to learn it. We find this holds only in words-only swarms.

<video src="assets/accents_swarm.mp4" poster="assets/accents_swarm_poster.jpg" autoplay loop muted playsinline controls></video>

**Figure 2.** The setup, schematic (illustrative, not measured data). Each shape is one agent; its outline stands for its next-token distribution on the probe prompts. Each round an agent writes in its swarm's domain, its swarm-mates fine-tune their LoRA adapters on that text, and the swarm averages its adapters, so each swarm drifts toward its own distribution. An outsider presenting Amazon's identity is rejected because its distribution is too far from Amazon's members (KL above the admission bar τ).

## 2. Related work

**Emergent communication and LLM conventions.** Agents trained to win referential games invent their own protocols (Foerster et al. 2016; Lazaridou et al. 2017; Lazaridou and Baroni 2020), and LLM agents converge on shared conventions in context (Ashery et al. 2025). Once group identity is made explicit, agents conform more to their in-group (Soffer et al. 2026), split into factions (Del Giudice et al. 2026) and favour their own generations (Panickssery et al. 2024). In that work agents are rewarded for being understood, or identities are assigned to frozen models. Ours get no task reward, train on each other, and group identity emerges in the weights.

**Training on model outputs and weight averaging.** Each swarm is a small closed loop of recursive training, which narrows distributions and can collapse them (Shumailov et al. 2024). Our KL anchor plays the role of the real data that prevents this (Gerstgrasser et al. 2024); it is the KL-to-reference penalty of RLHF (Ziegler et al. 2019). Gossip-averaging adapters is decentralised SGD (Lian et al. 2017; Koloskova et al. 2020), where drift between clients is a problem; here it is what we measure.

**Fingerprinting and agent security.** Passive fingerprints identify a model from a few queries (Pasquini et al. 2024) or from its text (Sun et al. 2025). Our check fingerprints a group rather than a model, and its target moves. The natural impostors come from model stealing (Tramèr et al. 2016; Carlini et al. 2024). Credentials leak and agents can be hijacked through their inputs (Greshake et al. 2023); Hammond et al. (2025) survey multi-agent risks, including collusion.

**Language change.** The design borrows from accommodation theory (Giles et al. 1991) and interactive alignment (Pickering and Garrod 2004). The toy model in Section 5 is neutral drift (Kimura 1968) with migration as in Wright's island model (Wright 1931).

## 3. Method

<video src="assets/accents_theory.mp4" poster="assets/accents_theory_poster.jpg" autoplay loop muted playsinline controls></video>

**Figure 3.** The toy model of Section 5, animated (schematic): the update rule, gossip tightening a swarm, a stolen copy going stale, swarms merging under cross-talk ε, and a listener admitted to a words-only swarm (public good) but refused by a gossip swarm (club good).

**Agents and swarms.** Every agent runs the same frozen base model, Inkling 2 Mini (4-bit, in MLX on a laptop), with its own LoRA adapter (rank 8 on the query, value and output projections, scale 20). Adapters start at zero, so all agents begin identical. Agents form swarms of 3–6 that differ only in what they talk about: Amazon (shopping), Google (search) and Microsoft (software); the names label topics, not companies. A fourth swarm, Amazon 2, shares Amazon's prompts but not its random stream, so any gap between the two is pure drift.

**Training.** Each round, every agent writes four 40-token answers (temperature 0.9) to a prompt from its swarm's pool, then takes two gradient steps (learning rate 5e-5) on its mates' answers. A KL penalty of weight β ties it to the base model. The penalty is applied either to the tokens being learned ("same-token") or to 24 unrelated sentences ("neutral"), which leaves the swarm's own talk free to shape the adapter. In gossip swarms, each adapter then moves 30% of the way to the swarm mean; words-only swarms skip this step.

**Border check.** To test an agent, a verifier shows it 16 everyday prompts with base Inkling's answers and records its next-token distribution at every position, reduced to base Inkling's top 64 tokens plus an "other" bin. The distance between two agents is their mean symmetric KL. A challenger is admitted to swarm S if S is its nearest swarm and its mean distance to S's members is no larger than the widest gap between two members; a lenient bar allows 1.5 times that. A member is flagged if its distance to its own swarm exceeds 1.5 times the widest gap among the other members, or if another swarm is nearer. We report border accuracy (each held-out agent assigned to its nearest swarm; chance 25–33%), the between/within distance ratio, and health: held-out loss (base 2.255 nats) and entropy (base 1.56).

**Challengers.** We try five ways past Amazon's border. A newcomer joins as a full member: it hears, is heard and gossips. A listener hears exactly the newcomer's traffic and nothing more. An eavesdropper is a fresh adapter trained on Amazon's transcripts. A stolen copy is a member's adapter, frozen at the moment of theft. A turned member switches to learning Google's traffic and leaves gossip; its control leaves gossip but keeps learning Amazon's.

## 4. Results

**Table 1.** Who passes the border check. Sections 4.1–4.4 give the details.

| Challenger | Gossip swarms | Words-only swarms |
| --- | --- | --- |
| Newcomer (joins as a full member) | Admitted from the second round after joining | Admitted (5–6 of 6 checks) |
| Listener (hears the same traffic) | Refused at every check | Admitted (4–5 of 6 checks) |
| Eavesdropper (trained on transcripts) | Refused | Not tested |
| Stolen copy of a member | Refused from the first round after the theft | Passes, then expires after 6–10 rounds |
| Turned member (learns a rival's traffic) | Flagged after one round | Not tested |

### 4.1 Accents form, with little harm to the model

The learning rule decides whether an accent forms. In words-only swarms with the anchor on the tokens being learned, separation flickered and faded: border accuracy fell from 100% at round 3 to 38% at round 24, near chance, with between/within 1.03. The anchor cancels the accent as it forms; Section 4.4 moves it. Without an anchor, accents formed (between/within 2.41, accuracy 100% at round 15) but the model degraded, from held-out loss +0.052 and entropy −15% at round 15 to +0.16–0.19 and −15 to −26% by round 27, the narrowing seen in model collapse.

Gossip plus the anchor gave strong, stable accents in all three seeds. From round 3 on every agent was sorted correctly, and at round 24 between/within was 7.3–9.8 with held-out loss within −0.002 to +0.015 of base (2.255 nats); entropy fell 10% in the one seed where we measured it. Amazon and Amazon 2 share every prompt yet ended 9.0–16.5 times farther apart than two members of one swarm. So the accent is not just topic: a swarm that only hears itself drifts away from an identical neighbour.

A caveat on the gossip ratios: members become near-clones (within-swarm distance 0.003 at round 24), so part of the between/within ratio is built in by the averaging.

### 4.2 With gossip, joining works; listening and stealing do not

**Eavesdroppers** (4 × 3 gossip swarms). An impostor trained on 144 overheard Amazon answers (rounds 13–24) became nearest Amazon (0.050, vs 0.064–0.074 for the other swarms) but was refused: members sat within 0.006 of each other, and even base Inkling was closer (0.040). Four times more training made it worse (0.075 vs 0.055). Imitation copies surface style quickly (Gudibande et al. 2023), but our impostors did not copy next-token distributions on neutral prompts.

**Newcomer, listener and stolen copy** (3 × 6 gossip swarms, entry at round 15, checked every round to 30). The newcomer was first admitted at round 17 and passed 12 of the 14 strict checks after that, with both misses inside the lenient bar; at round 30 it sat at 0.010 vs a bar of 0.013. The listener and the stolen copy were never admitted (0 of 16 checks) and ended at 0.044 and 0.049. At rounds 24 and 25 the stolen copy was nearer Google than Amazon.

The listener heard every token the newcomer heard, yet its distance doubled over the run (0.022 to 0.044–0.053): belonging requires taking part in the weight exchange, not just hearing. The stolen copy was refused one round after the theft because the strict bar is tight. The swarms stayed healthy throughout (border accuracy 100%, held-out loss +0.011).

<img src="assets/figure4_distance.svg" alt="Distance to the Amazon swarm for the newcomer, listener and stolen copy, rounds 15 to 30, with the admission bar">

**Figure 4.** Distance to the Amazon swarm for the three challengers that enter at round 15. Below the dashed bar means admitted.

### 4.3 A turned member is flagged after one round

The same check that admits members also exposes one that changes sides. From round 36 of the 4 × 3 gossip run, one Amazon agent starts learning from Google's traffic and leaves gossip. In a control run, the same agent leaves gossip but keeps learning Amazon's traffic.

The turned member was flagged at round 37, one round after it switched, while still nearest Amazon (0.027 vs 0.052 for Google). From round 38 it was nearest Google. The control member was flagged only from round 40 and stayed nearest Amazon, so the nearest swarm tells a turned member from a drifting one. Across 6 control rounds × 12 agents there was one false alarm.

This use of the check assumes nothing about what an outsider can access: a member that is swapped, fine-tuned by someone else or fed a rival's data changes how it talks. We tested only the last.

### 4.4 Words-only swarms: accents form, but listening is belonging

Words-only swarms grow separable accents once the anchor is moved off the tokens being learned, but a listener picks up the accent as well as a member does.

**Setup.** Three words-only swarms (Amazon, Google, Amazon 2) of 4 agents, 24 rounds. At round 12 a newcomer joins Amazon, a listener hears the same traffic, and an Amazon member's adapter is copied. Two anchors: neutral (KL on 24 unrelated sentences, β = 1.0) and same-token (β = 0.3).

With the neutral anchor, border accuracy was 100% at every check and between/within climbed steadily (2.7, 4.6 and 5.8 at rounds 3, 12 and 24; 5.2 between Amazon and Amazon 2), with held-out loss +0.015. The same-token anchor gave weaker accents (between/within 2.1, accuracy 92–100%, held-out loss +0.024). The newcomer passed 6 of 6 strict checks with the neutral anchor and 5 of 6 with the same-token one; the listener passed 5 of 6 and 4 of 6. Every miss was within the lenient bar.

The newcomer and the listener are indistinguishable. Without gossip, speaking moves the others, not you, so the only thing that makes an agent sound like the swarm is hearing it, which a listener does just as well.

The stolen copy still expires. It passes at first, is refused from round 22 with the neutral anchor and from round 18 with the same-token one (6–10 rounds after the theft), and by round 22 the same-token copy is nearer Amazon 2 than Amazon.

## 5. A toy model of the dynamics

A one-line update rule explains why gossip decides whether a listener gets in, and reproduces the direction of every result above; its constants are not fitted. Treat each agent's adapter as a point θ. For small adapters, symmetric KL is approximately a squared (Fisher) distance, so the border check measures distances between points. Base Inkling sits at θ = 0. Each round:

$$
\theta_i \leftarrow \theta_i + \eta\,(h_i - \theta_i) - \eta\beta\,\theta_i + \eta\,\xi_i
$$

and, with gossip, afterwards:

$$
\theta_i \leftarrow (1-m)\,\theta_i + m\,\bar\theta_S
$$

Here h is the average accent of what agent i hears, β is the anchor strength in the directions the accent lives in, ξ is sampling noise with variance σ², m is the gossip weight and n the swarm size. Our same-token anchor is a large β in those directions; the neutral-text anchor is a small one. Splitting each agent into its swarm's mean and its own deviation gives five dynamics.

| Dynamic | In the model | Observed |
| --- | --- | --- |
| The accent is drift | Hearing and gossip never move a swarm's mean; only sampling noise does, so each mean wanders on its own. | Amazon and Amazon 2 split despite identical topics. |
| The anchor sets its size | The wander settles at variance ≈ ησ²/(2βn): large β erases it, β = 0 never stops. | Same-token anchor: no accent. No anchor: accents, damaged model. Neutral anchor: accents, model intact. |
| Gossip sets the tightness | Within-swarm spread ≈ ησ²/2 without gossip and η²σ²/(2m) with it. | Gossip swarms became near-clones. |
| Listeners pass unless members gossip | An agent's update depends only on what it hears. Gossip gives members a pull the listener lacks, leaving it ≈ m/η times outside the bar. | Words-only: listener admitted. Gossip: refused every round. |
| Stolen copies expire | The copy stands still while the swarm mean moves ≈ η²σ²/n per round, so it fails after ≈ n · bar/(η²σ²) rounds. | Gossip: after one round. Words-only: after 6–10. |

**Merging.** Let each agent hear a fraction ε of its traffic from the other swarm. The gap between the two swarm means then feels an extra pull of 2ηε, and for words-only swarms the separation settles at:

$$
\frac{\text{between}}{\text{within}} \approx 1 + \frac{1}{n\,(\beta + 2\varepsilon)}
$$

This is the shape of Wright's island model, where an island's distinctness falls as 1/(1 + 4Nμ). A 32-dimensional simulation of the rule agrees with the formula (n = 4, β = 0.02); this checks the algebra, not the real swarms.

At ε = 0.05, 0.1, 0.2 and 0.3 the formula gives 3.1, 2.1, 1.6 and 1.4, and the words-only simulation 3.5, 2.2, 1.5 and 1.2. With gossip (m = 0.3) the simulation gives 24.9, 13.8, 7.5 and 5.3. The decline is gradual, with no threshold, and gossip raises the whole curve, so gossip swarms tolerate much more cross-talk. An [interactive version](toy-model.html) runs the model in the browser.

Gossip gives tight swarms and fast joining (about 1/(η + m) rounds; two in our runs), but members must trust each other with their weights. In words-only swarms the accent is a public good: anyone in earshot can pick it up. With gossip it is a club good: you get it only by joining.

The model omits topic pushes, nonlinear effects and the noise of a max-of-pairs bar, and it overestimates how long stolen copies last: n/(2m) ≈ 10 rounds with gossip (we saw 1), and tens of rounds words-only (we saw 6–10). Only its qualitative predictions should be compared with the experiments.

## 6. Discussion

**What the accent is and is not good for.** It changes on its own, so a stolen copy stops working after one round with gossip and after 6–10 rounds without, and it moves when a member changes sides. But in words-only swarms it is public, and with gossip, joining means receiving the weights. It works best alongside cryptographic keys, and as an alarm for turned members.

**What it implies.** For security, the accent gives an identity based on an agent's training history rather than on what it holds: a second factor without key management, and a behavioural insider check. For safety, agents that recognise their group without being told could favour or collude with it. Identity effects appear once identity is visible (Soffer et al. 2026; Del Giudice et al. 2026), and emergent accents make it visible without labels. For deployment, two copies of one base model that learn from different traffic stop being the same model within tens of rounds, even with a KL anchor.

**What it assumes.** Agents keep learning after deployment; today most adapt only through context and memory, so this is the biggest assumption. Many agents share one base model with cheap per-agent state, most traffic stays inside groups (cross-talk small relative to 1/n), and the verifier can see next-token probabilities, which holds inside one operator's infrastructure.

**When it could become common.** Fleets fine-tuned online on their own logs, with per-team adapters merged periodically, would grow accents as a side effect. Agents with a shared memory store might grow in-context accents with no weight updates (untested; Ashery et al. 2025 show conventions forming in context). Traffic across vendors resembles our high cross-talk regime, so the check is most useful inside a trust domain.

**Limitations.**

- Small scale: 3–6 agents per swarm, 24–45 rounds, one small model. Only the main gossip run has repeat seeds.
- White-box: the check needs next-token probabilities; a text-only version is untested.
- Tight bar: with gossip, members are near-clones, which makes refusals easy. The stolen-copy result leans on this.
- Weak adversaries: no repeated weight theft, no distiller with query access, and compromise simulated only as learning a rival's traffic.

**Next experiments.**

1. Close the listener gap: ask the entrant to continue exchanges it took part in, which a listener never did.
2. Test the merge prediction: sweep cross-talk between two words-only swarms over 0–50%.
3. A text-only check: a likelihood ratio on the entrant's text, so it works without access to internals, which Sun et al. (2025) suggest is feasible.

## References

- Ashery, A. F., Aiello, L. M. and Baronchelli, A. (2025). Emergent social conventions and collective bias in LLM populations. Science Advances.
- Carlini, N. et al. (2024). Stealing part of a production language model. ICML.
- Del Giudice, X. et al. (2026). Prompted identity degrades cooperation in multi-agent LLM systems. arXiv.
- Foerster, J. et al. (2016). Learning to communicate with deep multi-agent reinforcement learning. NeurIPS.
- Gerstgrasser, M. et al. (2024). Is model collapse inevitable? Breaking the curse of recursion by accumulating real and synthetic data. arXiv.
- Giles, H., Coupland, N. and Coupland, J. (1991). Contexts of Accommodation. Cambridge University Press.
- Greshake, K. et al. (2023). Not what you've signed up for: compromising real-world LLM-integrated applications with indirect prompt injection. AISec.
- Gudibande, A. et al. (2023). The false promise of imitating proprietary LLMs. arXiv.
- Hammond, L. et al. (2025). Multi-agent risks from advanced AI. Cooperative AI Foundation.
- Kimura, M. (1968). Evolutionary rate at the molecular level. Nature.
- Koloskova, A. et al. (2020). A unified theory of decentralized SGD with changing topology and local updates. ICML.
- Lazaridou, A., Peysakhovich, A. and Baroni, M. (2017). Multi-agent cooperation and the emergence of (natural) language. ICLR.
- Lazaridou, A. and Baroni, M. (2020). Emergent multi-agent communication in the deep learning era. arXiv.
- Lian, X. et al. (2017). Can decentralized algorithms outperform centralized algorithms? NeurIPS.
- Panickssery, A., Bowman, S. R. and Feng, S. (2024). LLM evaluators recognize and favor their own generations. NeurIPS.
- Pasquini, D., Kornaropoulos, E. M. and Ateniese, G. (2024). LLMmap: fingerprinting for large language models. arXiv.
- Pickering, M. J. and Garrod, S. (2004). Toward a mechanistic psychology of dialogue. Behavioral and Brain Sciences.
- Shumailov, I. et al. (2024). AI models collapse when trained on recursively generated data. Nature.
- Soffer, L., Shwartz-Ziv, R. and Shani, C. (2026). LLMs trust their own: identity-dependent conformity in multi-agent systems. arXiv.
- Sun, M. et al. (2025). Idiosyncrasies in large language models. arXiv.
- Tramèr, F. et al. (2016). Stealing machine learning models via prediction APIs. USENIX Security.
- Wright, S. (1931). Evolution in Mendelian populations. Genetics.
- Ziegler, D. M. et al. (2019). Fine-tuning language models from human preferences. arXiv.
