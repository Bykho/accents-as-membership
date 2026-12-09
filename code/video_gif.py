"""20-second loop for the tweet: agents are shapes, the shape is the accent. Illustrative, not measured.
    .venv-manim/bin/manim --resolution 1280,720 --frame_rate 30 experiments/dialects/video_gif.py Swarm
Beats: 12 identical copies -> they talk, each swarm bends into its own shape -> a spy copies Amazon's shape from
outside... (old) -> now: a Google agent puts on Amazon's colour (its claimed ID) but keeps Google's shape (its accent);
Amazon's real outline is laid over it and it is blocked on its first message."""
import numpy as np
from manim import *

BG, INK, DIM, RED, SPY = "#141418", "#F2F2F4", "#7C7C86", "#FF5A5A", "#9A9AA4"
COL = {"amazon": "#F29A4A", "amazon2": "#C08CF0", "google": "#5AA0FF", "microsoft": "#4FD39A"}
FONT = "Avenir Next"
config.background_color = BG

# accent = harmonic coefficients of the outline: r(th) = R (1 + sum_k a_k cos(k th + p_k)), k = 2..5
K = np.array([2, 3, 4, 5])
ACC = {"amazon": [0.00, 0.17, 0.00, 0.03], "amazon2": [0.13, 0.06, 0.00, 0.02],
       "google": [0.02, 0.00, 0.15, 0.00], "microsoft": [0.00, 0.03, 0.00, 0.16]}
PH = {"amazon": [0, 1.57, 0, 0], "amazon2": [0.4, 1.57, 0, 0], "google": [0, 0, 0.785, 0], "microsoft": [0, 0, 0, 1.57]}
CENT = {"amazon": [-3.2, 0.9], "amazon2": [3.2, 0.9], "google": [-3.2, -2.15], "microsoft": [3.2, -2.15]}
SW = list(CENT)
R0 = 0.47
rng = np.random.default_rng(4)
JIT = {f"{s}.{i}": rng.normal(0, 0.018, 4) for s in SW for i in range(3)}
TH = np.linspace(0, TAU, 97)[:-1]


CLOCK = [0.0]


def outline(center, a, p, R=R0, live=0.0):
    w = CLOCK[0] * 0.35 * live
    r = R * (1 + 0.025 * live * np.sin(2.2 * CLOCK[0] + center[0]) +
             (np.array(a)[:, None] * np.cos(K[:, None] * (TH + w) + np.array(p)[:, None])).sum(0))
    return np.stack([center[0] + r * np.cos(TH), center[1] + r * np.sin(TH), 0 * TH], 1)


def pos(s, i):
    c = CENT[s]; ang = PI / 2 + i * TAU / 3
    return np.array([c[0] + 1.0 * np.cos(ang), c[1] + 0.78 * np.sin(ang), 0])


def T(s, size=30, color=INK):
    return Text(s, font=FONT, font_size=size, color=color, weight=MEDIUM)


class Swarm(MovingCameraScene):
    def construct(self):
        gs = {sw: ValueTracker(0.0) for sw in SW}      # accent growth per swarm 0..1
        dimv = {sw: ValueTracker(1.0) for sw in SW}
        jit = ValueTracker(1.0)                        # within-swarm spread (gossip pulls it down)
        turn = ValueTracker(0.0)     # amazon.0 defecting 0..1
        caught = ValueTracker(0.0)

        def shape_of(s, i):
            gv = gs[s].get_value()
            ag = f"{s}.{i}"; a = np.array(ACC[s]) * gv + JIT[ag] * min(1, gv * 3) * jit.get_value() * 1.6; p = PH[s]
            col = interpolate_color(ManimColor(INK), ManimColor(COL[s]), min(1, gv * 1.6))
            if ag == "amazon.0" and turn.get_value() > 0:
                u = turn.get_value()
                a = (1 - u) * a + u * (np.array(ACC["google"]) + JIT[ag])
                p = [(1 - u) * x + u * y for x, y in zip(PH["amazon"], PH["google"])]
                col = interpolate_color(ManimColor(COL["amazon"]), ManimColor(COL["google"]), u)
            return a, p, col

        def agent(s, i):
            a, p, col = shape_of(s, i)
            o = dimv[s].get_value()
            return Polygon(*outline(pos(s, i), a, p, live=1.0), stroke_color=col, stroke_width=3.6, stroke_opacity=o,
                           fill_color=col, fill_opacity=0.32 * o)

        agents = {f"{s}.{i}": always_redraw(lambda s=s, i=i: agent(s, i)) for s in SW for i in range(3)}
        ring = always_redraw(lambda: Circle(radius=R0 * 1.55, stroke_color=RED, stroke_width=4, fill_opacity=0)
                             .move_to(pos("amazon", 0)).set_stroke(opacity=caught.get_value()))
        names = VGroup(*[T(n, 20, COL[s]).move_to([CENT[s][0], CENT[s][1] + 1.62 if CENT[s][1] > 0 else CENT[s][1] - 1.38, 0])
                         for s, n in zip(SW, ["Shopping", "Shopping 2", "Search", "Software"])])
        cap = [VMobject()]
        fr = self.camera.frame
        FW, FH = config.frame_width, config.frame_height

        def say(txt, rt=0.5):
            new = T(txt, 32); w0 = new.width
            new.add_updater(lambda m: m.set_width(w0 * fr.width / FW).move_to(fr.get_top() + DOWN * 0.62 * fr.height / FH))
            new.update()
            self.play(FadeOut(cap[0]), FadeIn(new), run_time=rt)
            cap[0].clear_updaters(); self.remove(cap[0]); cap[0] = new

        def flights(pairs, rt, extra=()):
            dots, anims = [], []
            for src, dst, col in pairs:
                for k in range(3):
                    d = Dot(src, radius=0.07, color=col).set_opacity(0.95)
                    dots.append(d)
                    anims.append(Succession(Wait(k * 0.12), d.animate(path_arc=0.9, run_time=rt - 0.3,
                                                                      rate_func=smooth).move_to(dst)))
            self.add(*dots)
            self.play(*anims, *extra, run_time=rt)
            self.remove(*dots)

        clock = ValueTracker(0.0)
        clock.add_updater(lambda m, dt: (m.increment_value(dt), CLOCK.__setitem__(0, m.get_value())))
        self.add(clock)

        # ---- 1. twelve identical agents
        self.add(*agents.values())
        for m in agents.values():
            m.set_opacity(0)
        say("12 agents. Same base model. Each has its own LoRA.")
        self.play(LaggedStart(*[FadeIn(m, scale=0.6) for m in agents.values()], lag_ratio=0.05), run_time=1.4)
        self.play(FadeIn(names), run_time=0.5)
        self.wait(1.5)

        # ---- 2. one round, up close: camera pushes into Amazon
        self.play(fr.animate.scale(0.55).move_to([-2.0, 1.15, 0]), *[dimv[x].animate.set_value(0.12) for x in SW if x != "amazon"],
                  names[1:].animate.set_opacity(0.12), run_time=1.6, rate_func=smooth)
        say("An agent writes about its swarm's topic.")
        chip = T("“user-friendly, secure checkout,\nfast delivery, great prices…”", 17, INK)
        box = RoundedRectangle(corner_radius=0.12, width=chip.width + 0.35, height=chip.height + 0.28,
                               stroke_color=COL["amazon"], stroke_width=2, fill_color=BG, fill_opacity=1)
        box.move_to([-0.45, 1.75, 0]); chip.move_to(box)
        tail = Line(pos("amazon", 0) + RIGHT * R0 * 1.05, box.get_left(), stroke_color=COL["amazon"], stroke_width=2)
        self.play(Create(tail), Create(box), run_time=0.5)
        self.play(AddTextLetterByLetter(chip, time_per_char=0.035))
        self.wait(1.3)
        say("Its teammates fine-tune on what it wrote.")
        msg = VGroup(box, chip); c1, c2 = msg.copy(), msg.copy()
        self.play(FadeOut(tail), c1.animate.scale(0.1).move_to(pos("amazon", 1)).set_opacity(0),
                  c2.animate.scale(0.1).move_to(pos("amazon", 2)).set_opacity(0), FadeOut(msg), run_time=1.0)
        self.remove(c1, c2)
        tags = VGroup(*[T("ΔW = B·A", 15, COL["amazon"]).next_to(pos("amazon", i), DOWN, R0 * 1.45) for i in (1, 2)])
        self.play(FadeIn(tags, shift=UP * 0.1), gs["amazon"].animate.set_value(0.35), run_time=1.4)
        self.wait(1.4)
        say("Then the swarm averages its adapters.")
        edges = VGroup(*[Line(pos("amazon", i), pos("amazon", j), stroke_color=INK, stroke_width=4,
                              buff=R0 * 1.15) for i, j in ((0, 1), (1, 2), (0, 2))])
        self.play(FadeOut(tags), Create(edges), run_time=0.7)
        self.play(jit.animate.set_value(0.35), gs["amazon"].animate.set_value(0.4), run_time=1.2)
        self.play(FadeOut(edges), run_time=0.5)
        self.wait(1.0)

        # ---- 3. pull back: many rounds, every swarm
        say("Repeat. Each swarm grows its own accent.")
        self.play(fr.animate.scale(1 / 0.55).move_to(ORIGIN), *[dimv[x].animate.set_value(1.0) for x in SW],
                  names.animate.set_opacity(1.0), run_time=1.4, rate_func=smooth)
        for step in range(4):
            pairs = [(pos(s, step % 3), pos(s, j), COL[s]) for s in SW for j in range(3) if j != step % 3]
            flights(pairs, 0.9, [gs[s].animate.set_value(0.4 + 0.6 * (step + 1) / 4) for s in SW])
        self.wait(1.5)

        # ---- 4. an outsider claims to be Amazon
        gate = np.array([0.0, -0.45, 0])
        fake = Polygon(*outline(pos("google", 0), ACC["google"], PH["google"]), stroke_color=COL["google"],
                       stroke_width=3.6, fill_color=COL["google"], fill_opacity=0.32)
        say("An outsider shows up claiming to be from Shopping.")
        self.play(fake.animate.move_to(gate), run_time=1.0)
        badge = T("“I'm Shopping”", 22, COL["amazon"]).next_to(gate, UP, R0 * 1.3)
        self.play(fake.animate.set_stroke(COL["amazon"]).set_fill(COL["amazon"], 0.32), FadeIn(badge), run_time=0.6)
        flights([(gate, pos("amazon", i), COL["amazon"]) for i in range(3)], 1.0)
        self.wait(1.0)

        # ---- 5. its accent gives it away
        say("Its accent gives it away.")
        self.play(fr.animate.scale(0.7).move_to(gate + UP * 0.3), fake.animate.scale(1.8), badge.animate.shift(UP * 0.4),
                  *[dimv[x].animate.set_value(0.18) for x in SW], names.animate.set_opacity(0.18), run_time=1.0)
        real = Polygon(*outline(gate, ACC["amazon"], PH["amazon"], R=R0 * 1.8), stroke_color=INK, stroke_width=3.5)
        self.play(Create(real), run_time=0.8)
        self.wait(1.2)
        no = T("✕  KL > τ", 26, RED).next_to(gate, DOWN, R0 * 2.0)
        flash = Rectangle(width=FW * 2, height=FH * 2, stroke_width=0, fill_color=RED, fill_opacity=0.18)
        self.play(fake.animate.set_stroke(RED).set_fill(RED, 0.35), FadeOut(badge), FadeIn(no, scale=1.5),
                  Wiggle(fake, scale_value=1.12, rotation_angle=0.1), FadeIn(flash, rate_func=there_and_back), run_time=0.7)
        self.remove(flash)
        say("Rejected.")
        self.wait(2.2)
        self.play(FadeOut(real), fake.animate(rate_func=rush_into).move_to(gate + DOWN * 3).scale(0.3).set_opacity(0),
                  FadeOut(no), fr.animate.scale(1 / 0.7).move_to(ORIGIN), *[dimv[x].animate.set_value(1.0) for x in SW],
                  names.animate.set_opacity(1.0), run_time=1.0)
        self.remove(fake)
        self.wait(1.2)
        self.play(FadeOut(VGroup(*agents.values(), names, cap[0])), run_time=1.0)
        self.wait(0.2)
