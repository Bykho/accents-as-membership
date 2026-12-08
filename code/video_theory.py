"""Second half of the tweet video: the toy model, in the same visual language as video_gif.py. Illustrative.
    .venv-manim/bin/manim --resolution 1280,720 --frame_rate 30 experiments/dialects/video_theory.py Theory
Beats: update rule term by term -> gossip tightens a swarm -> a stolen copy goes stale -> cross-talk merges swarms
(island-model form) -> economics: words-only accent is a public good, gossip accent a club good."""
import numpy as np
from manim import *

BG, INK, DIM, RED, GRN, SPY = "#141418", "#F2F2F4", "#7C7C86", "#FF5A5A", "#4FD39A", "#9A9AA4"
AMZ, GOO = "#F29A4A", "#5AA0FF"
FONT, MATH = "Avenir Next", "STIX Two Text"
config.background_color = BG
rng = np.random.default_rng(11)


def T(s, size=30, color=INK):
    return Text(s, font=FONT, font_size=size, color=color, weight=MEDIUM)


def M(s, size=36, color=INK):
    return Text(s, font=MATH, font_size=size, color=color, slant=ITALIC)


class Theory(Scene):
    def construct(self):
        cap = [VMobject()]

        def say(txt, rt=0.5):
            new = T(txt, 30).to_edge(UP, buff=0.4)
            self.play(FadeOut(cap[0]), FadeIn(new), run_time=rt)
            cap[0] = new

        def clear(*keep, rt=0.6):
            self.play(*[FadeOut(m) for m in self.mobjects if m not in keep], run_time=rt)

        # ---- title card
        t = T("Why it works: a toy model", 40)
        self.play(FadeIn(t, shift=UP * 0.2), run_time=0.8)
        self.wait(1.3)
        self.play(FadeOut(t), run_time=0.5)

        # ---- 1. the update rule, term by term
        say("Each agent is a point. Every round:")
        base = VGroup(Circle(0.14, color=DIM, stroke_width=3), T("base model", 18, DIM)).arrange(DOWN, 0.12)
        base.move_to([-3.2, -1.9, 0]); B = base[0].get_center()
        th = np.array([0.2, 0.2, 0]); h = np.array([3.0, 0.9, 0])
        hdot = VGroup(Circle(0.16, color=AMZ, stroke_width=3), T("what its mates said", 18, AMZ)).arrange(DOWN, 0.12)
        hdot.move_to(h + DOWN * 0.18)
        dot = Dot(th, radius=0.13, color=AMZ)
        eq = [M("θ ← θ"), M("+ η(h − θ)", color=AMZ), M("− ηβθ", color=INK), M("+ ηξ", color=DIM)]
        row = VGroup(*eq).arrange(RIGHT, 0.25).move_to([0, 2.25, 0])
        self.play(FadeIn(base), FadeIn(dot, scale=0.5), FadeIn(eq[0]), run_time=0.8)
        self.wait(0.6)
        a1 = Arrow(th, th + 0.55 * (h - th), buff=0.15, color=AMZ, stroke_width=5)
        self.play(FadeIn(hdot), FadeIn(eq[1]), GrowArrow(a1), run_time=0.9)
        self.wait(1.0)
        a2 = Arrow(th, th + 0.45 * (B - th), buff=0.15, color=INK, stroke_width=5)
        l2 = T("KL anchor (pull to base)", 18, INK).next_to(a2.get_end(), DOWN, 0.2)
        self.play(FadeIn(eq[2]), GrowArrow(a2), FadeIn(l2), run_time=0.9)
        self.wait(1.0)
        a3 = Arrow(th, th + np.array([-0.55, 0.75, 0]), buff=0.15, color=DIM, stroke_width=5)
        l3 = T("sampling noise", 18, DIM).next_to(a3.get_end(), LEFT, 0.12)
        self.play(FadeIn(eq[3]), GrowArrow(a3), FadeIn(l3), run_time=0.9)
        self.wait(1.4)
        # run it: the point follows the sum of the three pulls
        self.play(FadeOut(VGroup(a1, a2, a3, l2, l3)), run_time=0.4)
        x = th.copy(); trail = [x.copy()]
        for _ in range(7):
            x = x + 0.35 * (h - x) - 0.35 * 0.25 * (x - B) + np.r_[rng.normal(0, 0.25, 2), 0]
            trail.append(x.copy())
        path = VMobject(stroke_color=AMZ, stroke_width=2, stroke_opacity=0.5).set_points_smoothly(trail)
        self.play(MoveAlongPath(dot, path), Create(path), run_time=2.4, rate_func=linear)
        self.wait(0.8)
        clear(cap[0])

        # ---- 2. gossip tightens a swarm
        say("Gossip pulls members together.")
        g_eq = M("θᵢ ← (1 − m) θᵢ + m θ̄", 36).move_to([0, 2.25, 0])
        self.play(FadeIn(g_eq), run_time=0.6)
        C = {"words": np.array([-3.3, -0.4, 0]), "gossip": np.array([3.3, -0.4, 0])}
        st = {k: [c + np.r_[rng.normal(0, 0.85 if k == 'words' else 0.18, 2), 0] for _ in range(3)] for k, c in C.items()}
        dots = {k: [Dot(p, radius=0.12, color=AMZ) for p in st[k]] for k in C}
        hull = {k: always_redraw(lambda k=k: Polygon(*[d.get_center() for d in dots[k]], stroke_color=AMZ, stroke_width=1.5,
                                                      stroke_opacity=0.6, fill_color=AMZ, fill_opacity=0.12)) for k in C}
        labs = VGroup(T("words only", 24, INK).move_to(C["words"] + DOWN * 2.0),
                      T("with gossip", 24, INK).move_to(C["gossip"] + DOWN * 2.0),
                      M("spread ≈ ησ²/2", 24, DIM).move_to(C["words"] + DOWN * 2.5),
                      M("spread ≈ η²σ²/2m", 24, DIM).move_to(C["gossip"] + DOWN * 2.5))
        self.play(*[FadeIn(d) for k in C for d in dots[k]], FadeIn(hull["words"]), FadeIn(hull["gossip"]), FadeIn(labs),
                  run_time=0.7)
        SPREAD = {"words": 0.85, "gossip": 0.18}
        for step in range(6):
            P = {}
            for k, c in C.items():
                drift = c + np.r_[rng.normal(0, 0.25, 2), 0]
                P[k] = [drift + np.r_[rng.normal(0, SPREAD[k], 2), 0] for _ in range(3)]
            self.play(*[dots[k][i].animate.move_to(P[k][i]) for k in C for i in range(3)], run_time=0.55)
        self.wait(1.2)
        clear(cap[0])

        # ---- 3. a stolen copy goes stale
        say("A stolen copy goes stale.")
        f_eq = M("expires after ≈ n · bar / η²σ² rounds", 32).move_to([0, 2.25, 0])
        path_pts = [np.array([-2.6, -0.6, 0]), np.array([-1.2, -0.1, 0]), np.array([0.2, -0.8, 0]),
                    np.array([1.6, -0.3, 0]), np.array([2.8, 0.2, 0])]
        mu = ValueTracker(0.0)
        walk = VMobject().set_points_smoothly(path_pts)
        offs = [np.array([0, 0.32, 0]), np.array([-0.3, -0.2, 0]), np.array([0.3, -0.2, 0])]
        ctr = lambda: walk.point_from_proportion(mu.get_value())
        sw = [always_redraw(lambda o=o: Dot(ctr() + o, radius=0.12, color=AMZ)) for o in offs]
        bar = always_redraw(lambda: DashedVMobject(Circle(1.05, color=AMZ, stroke_width=2.5).move_to(ctr()), num_dashes=40))
        copy = Dot(path_pts[0] + offs[1], radius=0.12, color=SPY)
        cl = T("stolen copy", 18, SPY).next_to(copy, DOWN, 0.18)
        self.play(FadeIn(f_eq), *[FadeIn(d) for d in sw], Create(bar), FadeIn(copy), FadeIn(cl), run_time=0.8)
        self.wait(0.8)
        self.play(mu.animate.set_value(0.45), run_time=2.2, rate_func=linear)
        no = T("✕ refused", 22, RED).next_to(copy, UP, 0.2)
        self.play(copy.animate.set_color(RED), cl.animate.set_color(RED), FadeIn(no, scale=1.4), run_time=0.5)
        self.play(mu.animate.set_value(1.0), run_time=2.0, rate_func=linear)
        self.wait(0.6)
        clear(cap[0])

        # ---- 4. cross-talk merges swarms
        say("Let swarms overhear each other, and they merge.")
        m_eq = M("between / within ≈ 1 + 1 / n(β + 2ε)", 34).move_to([0, 2.25, 0])
        wr = T("same form as Wright's island model in population genetics", 18, DIM).next_to(m_eq, DOWN, 0.2)
        eps = ValueTracker(0.0)
        ratio = lambda: 1 + 1 / (3 * (0.1 + 2 * eps.get_value()))
        half = lambda: 0.45 + 2.3 * (ratio() - 1) / (1 / 0.3)
        sw_o = [np.array([0, 0.32, 0]), np.array([-0.3, -0.2, 0]), np.array([0.3, -0.2, 0])]
        A = [always_redraw(lambda o=o: Dot(np.array([-half(), -0.5, 0]) + o, radius=0.12, color=AMZ)) for o in sw_o]
        Bq = [always_redraw(lambda o=o: Dot(np.array([half(), -0.5, 0]) + o, radius=0.12, color=GOO)) for o in sw_o]
        rd = always_redraw(lambda: M(f"between / within = {ratio():.1f}", 26, INK).move_to([0, -1.75, 0]))
        sl0, sl1 = np.array([-2.0, -2.7, 0]), np.array([2.0, -2.7, 0])
        track = Line(sl0, sl1, color=DIM, stroke_width=3)
        knob = always_redraw(lambda: Dot(sl0 + (sl1 - sl0) * eps.get_value() / 0.4, radius=0.11, color=INK))
        sll = M("ε  cross-talk", 22, DIM).next_to(track, LEFT, 0.3)
        self.play(FadeIn(m_eq), FadeIn(wr), *[FadeIn(d) for d in A + Bq], FadeIn(rd), FadeIn(track), FadeIn(knob),
                  FadeIn(sll), run_time=0.8)
        self.wait(1.0)
        self.play(eps.animate.set_value(0.4), run_time=4.0, rate_func=smooth)
        self.wait(1.2)
        clear(cap[0])

        # ---- 5. economics
        say("Who can learn the accent by listening?")
        C = {"words": np.array([-3.3, -0.2, 0]), "gossip": np.array([3.3, -0.2, 0])}
        for k, c in C.items():
            self.add(*[Dot(c + o, radius=0.12, color=AMZ) for o in sw_o])
        circ = {k: DashedVMobject(Circle(1.0, color=AMZ, stroke_width=2.5).move_to(c), num_dashes=36) for k, c in C.items()}
        lis = {k: Dot(c + np.array([2.0, -1.3, 0]) * np.array([np.sign(-c[0]) * 0.9, 1, 0]), radius=0.12, color=SPY)
               for k, c in C.items()}
        heads = VGroup(T("words only", 24).move_to(C["words"] + UP * 1.55), T("with gossip", 24).move_to(C["gossip"] + UP * 1.55))
        self.play(*[Create(c) for c in circ.values()], *[FadeIn(l) for l in lis.values()], FadeIn(heads), run_time=0.8)
        fl = []
        for k, c in C.items():
            for j in range(3):
                d = Dot(c + sw_o[j], radius=0.06, color=AMZ)
                fl.append((d, lis[k].get_center()))
        self.add(*[d for d, _ in fl])
        self.play(*[d.animate(path_arc=0.6).move_to(p).set_opacity(0) for d, p in fl], run_time=1.0)
        self.play(lis["words"].animate.move_to(C["words"] + np.array([0.45, -0.5, 0])),
                  lis["gossip"].animate.move_to(C["gossip"] + np.array([-1.0, -1.05, 0])), run_time=1.4)
        ok = T("✓ admitted", 22, GRN).move_to(C["words"] + DOWN * 1.45)
        no = T("✕ refused", 22, RED).move_to(C["gossip"] + DOWN * 1.65)
        self.play(FadeIn(ok, scale=1.3), FadeIn(no, scale=1.3), lis["gossip"].animate.set_color(RED), run_time=0.6)
        self.wait(0.8)
        goods = VGroup(T("public good", 34, INK).move_to(C["words"] + DOWN * 2.6),
                       T("club good", 34, INK).move_to(C["gossip"] + DOWN * 2.6))
        self.play(FadeIn(goods, shift=UP * 0.2), run_time=0.7)
        self.wait(2.4)
        clear(rt=0.8)

        # ---- end card
        end = VGroup(T("Accents as Membership", 44), T("Inkling 2 Mini · LoRA swarms", 22, DIM)).arrange(DOWN, 0.3)
        self.play(FadeIn(end, shift=UP * 0.2), run_time=0.8)
        self.wait(2.2)
        self.play(FadeOut(end), run_time=0.6)
