+++
title = 'Second Order Fluids'
date = 2027-01-01T21:40:00-08:00
draft = false
+++
# Second Order Fluids

## 1. Introduction

I wrote these notes as part of a lecture I did for a special topics class I took on rheology with Professor Kamrin. 

To recap what we have discussed in our ongoing lecture series, rheology *is* continuum mechanics if we are to ignore specializations in developed theories that encodes a material's microstructure in its constitutive law. But when we begin to divert our attention towards materials with more complicated structures (or undergoing multiphysics processes), adjustments to the linear constitutive laws are required to enhance what base continuum theories can predict. This is indeed the case with fluids, even those that we encounter in our everyday lives, as they often behave in unexpected ways that are not describable by the classic Navier-Stokes equations. Then, formulating a proper theory for fluids with such complex structures is a matter of taking into consideration the nonlinear rheological behavior they may exhibit. Some known or observed rheological effects include:

<ol type="i" style="list-style-type: lower-roman;">
  <li><em>"Shear-rate" dependent viscosity.</em> This refers to the fluid displaying "shear-thinning" or "shear-thickening" behavior where the viscosity decreases or increases respectively with an increasing shear-rate. A wide range of non-Newtonian fluids are described by and grouped into this category.</li>
  <li><em>Normal-stress effects in steady shear flows.</em> Referring to fluids that exhibit a number of second-order effects associated with the inequality of normal stresses in steady shear flow or other simple flows. One notable second-order effect includes the 'Weissenberg effect,' in which a fluid climbs a rotating rod; the reversal direction of the secondary-flow pattern when a disc rotates a Newtonian fluid in a beaker.</li>
  <li><em>Transient responses in unsteady shear flows.</em> Associated with small-strain experiments (<em>i.e.</em> dynamic testing), in which the fluid is characterized by time-dependent behaviors such as: stress relaxation, creep, and recoil. Additionally, large-amplitude experiments have showcased some fluids to exhibit: recoil, shear flow with superposed oscillatory motion, and overshooting in stress at the start up of shear flow.</li>
</ol>

The earliest attempts to replace the linear viscous model for fluids involved using empiricism to create a constitutive law where the viscosity is no longer constant, but a function of the "shear-rate," often denoted as $\dot{\boldsymbol{\gamma}}$. This produces a model for the so-called 'generalized Newtonian fluid' and was used to describe shear-thinning and shear-thickening effects. As previously mentioned in lecture, the term "shear-rate" or "strain-rate" is a misnomer as it is not an explicit rate of another quantity. It is more apt to define the constitutive law for generalized Newtonian fluids through the rate of deformation tensor $\mathbf{D}$, that being the symmetric part of the velocity gradient. The next attempts were made to devise nonlinear viscoelastic models to describe, at least qualitatively, a wider range of phenomena beyond shear-rate dependent effects. These models hypothesized a constitutive law based on powers of the rate of deformation tensor, and eventually the so-called Rivlin-Ericksen tensors. This is the primary focus of our discussion, but historically the next stage in the development of nonlinear fluids involved integral expansions to provide models for "materials with memory."

Beyond the aforementioned rheological effects that non-Newtonian fluids have been observed to exhibit, in general we consider non-Newtonian fluids those for which the relation between the shear stress and the rate of deformation tensor is not linear. That is, the viscosity of a non-Newtonian fluid is not constant at a given temperature and pressure, but depends on $\mathbf{D}$, or more generally, the previous kinematic history of the fluid. Nonlinear fluids in *shear flow* can be classified into three broad types:

<ol type="i" style="list-style-type: lower-roman;">
  <li><em>Time-independent fluids.</em> Fluids for which the shear stress is a function of $\mathbf{D}$ and nothing else.</li>
  <li><em>Time-dependent fluids.</em> Fluids for which the relation between the shear stress and $\mathbf{D}$ depends on the time the fluid has been sheared.</li>
  <li><em>Viscoelastic materials.</em> Materials (not necessarily fluid) which have characteristics of both solids and fluids and demonstrate partial elastic recovery after deformation.</li>
</ol>

In our previous lectures, we have gone over fluids of the first type in more extensive detail. Here we will primarily be concerned with fluids which exhibit "second-order" effects, which have historically been referred to in the literature as viscoelastic fluids.

## 2. Preliminaries

### 2.1 Deformation Description

We begin our usual discussion on continuum theory, a la Professor James Casey [1], with a deformable 3-dimensional body $\mathscr{B}$ --- which may be regarded as an abstract Riemannian manifold upon which different metrics are induced as the deformation evolves. Let $X$ be an arbitrary body point and suppose that $\mathscr{B}$ has a reference configuration $\kappa\_0$ in Euclidean space $\mathcal{E}$, with $\kappa\_0(X) = \mathbf{X}$, the position vector of $X$. A motion of $\mathscr{B}$ is a smooth one-parameter family of configurations, with $\kappa\_t(X) = \mathbf{x}, \mathbf{x}$ being the position vector of $X$ at time $t$. One may also write $\mathbf{x}$ as a deformation mapping $\boldsymbol{\chi}$, that is,
\begin{equation}
    \mathbf{x} = \boldsymbol{\chi}(\mathbf{X}, t),
\end{equation}
as another representation of the motion. Assuming the motion is differentiable with respect to $\mathbf{X}$, then, holding t fixed,
\begin{equation}
    d\mathbf{x} = \mathbf{F}d\mathbf{X}, \text{ (the best formula ever)}.
\end{equation}
Then, by the chain rule, we have a relation for the deformation gradient,
\begin{equation}
    \mathbf{F} = \operatorname{Grad} \boldsymbol{\chi} = \mathbf{R}\mathbf{U} = \mathbf{V}\mathbf{R},
\end{equation}
where the latter equations are true by the polar decomposition theorem, in which we hold the mild restriction that $\det \mathbf{F} > 0$.

Now, let $\theta^i$ be an arbitrary curvilinear coordinate system on $\kappa\_0$, and let it be convected by the motion $\boldsymbol{\chi}$. $\theta^i$ is taken as coordinates on the manifold $\mathscr{B}$ itself. As such, a material point is identified by fixed values of the coordinates $\theta^i$ in all configurations. Then, the position vector of any material point at a given time $t$ is given by:
\begin{equation}
    \mathbf{x} = \mathbf{x}(\theta^i, t) = \boldsymbol{\chi}(\mathbf{X}(\theta^i), t).
\end{equation}
Thus, we may define a set of covariant or tangential basis vectors as
\begin{equation}
    \mathbf{G}\_i = \mathbf{X}\_{,i} = \frac{\partial \mathbf{X}}{\partial \theta^i}, \quad \mathbf{g}\_i = \mathbf{x}\_{,i} = \frac{\partial \mathbf{x}}{\partial \theta^i} = \frac{\partial \mathbf{x}}{\partial \mathbf{X}} \frac{\partial \mathbf{X}}{\partial \theta^i} = \mathbf{F}\mathbf{G}\_i,
\end{equation}
on the reference and current configurations respectively. Note that the latter equations for $\mathbf{g}\_i$ are true for sufficiently smooth deformations ($C^2$ is sufficient). We may similarly define a set of contravariant or dual basis vectors such that the following relations hold,
\begin{equation}
    \mathbf{G}^i \cdot \mathbf{G}\_j = \delta^i\_j, \quad \mathbf{g}^i \cdot \mathbf{g}\_j = \delta^i\_j,
\end{equation}
where $\delta^i\_j$ is the Kronecker delta.

Additionally, we have the following differential elements in the referential and current configurations:
\begin{equation}
    d\mathbf{X} = \mathbf{X}\_{,i} \\, d\theta^i = \mathbf{G}\_i \\, d\theta^i, \quad d\mathbf{x} = \mathbf{x}\_{,i} \\, d\theta^i = \mathbf{g}\_i \\, d\theta^i.
\end{equation}
Then,
\begin{equation}
    \mathbf{G}^j \cdot d\mathbf{X} = \mathbf{G}^j \cdot \mathbf{G}\_i \\, d\theta^i = \delta^j\_i \\, d\theta^i = d\theta^j,
\end{equation}
*i.e.*
\begin{equation}
    d\theta^i = \mathbf{G}^i \cdot d\mathbf{X}.
\end{equation}
Hence, from the differential relation $d\mathbf{x} = \mathbf{g}\_i(\mathbf{G}^i \cdot d\mathbf{X}) = (\mathbf{g}\_i \otimes \mathbf{G}^i)d\mathbf{X}$, it follows that
\begin{equation}
    d\mathbf{x} = \mathbf{F}d\mathbf{X}, \quad \text{where } \mathbf{F} = \mathbf{g}\_i \otimes \mathbf{G}^i.
\end{equation}
We also have the associated metric tensor components,
\begin{equation}
    G\_{ij} = \mathbf{G}\_i \cdot \mathbf{G}\_j, \quad g\_{ij} = \mathbf{g}\_i \cdot \mathbf{g}\_j,
\end{equation}
where clearly these tensor components are symmetric. Let $G^{ij} = \mathbf{G}^i \cdot \mathbf{G}^j$, $g^{ij} = \mathbf{g}^i \cdot \mathbf{g}^j$ be the dual metric components. From (10), we see that $\mathbf{F}^T = \mathbf{G}^i \otimes \mathbf{g}\_i$, hence,
\begin{equation}
    \mathbf{F}^T\mathbf{g}\_j = (\mathbf{G}^i \otimes \mathbf{g}\_i)\mathbf{g}\_j = g\_{ij}\mathbf{G}^i.
\end{equation}
Finally with the aid of (12), the right Cauchy-Green tensor can be written as,
\begin{equation}
    \mathbf{C} = \mathbf{F}^T\mathbf{F} = \mathbf{F}^T\mathbf{g}\_j \otimes \mathbf{G}^j = g\_{ij}\mathbf{G}^i \otimes \mathbf{G}^j.
\end{equation}

### 2.2 Rivlin-Ericksen Tensors

Suppose the pathlines of the motion are known and that the deformation history $\mathbf{F}(t)$ is known for all time $t$. One can differentiate $\mathbf{C}$ with respect to $t$, provided the motion is sufficiently smooth. Then for,
\begin{equation}
    \mathbf{C}(t) = \mathbf{F}^T(t)\mathbf{F}(t),
\end{equation}
we have,
\begin{equation}
    \dot{\mathbf{C}}(t) = \dot{\mathbf{F}}^T(t)\mathbf{F}(t) + \mathbf{F}^T(t)\dot{\mathbf{F}}(t).
\end{equation}
Recalling that $\dot{\mathbf{F}} = \mathbf{L}\mathbf{F}$ and suppressing the $t$ argument for algebraic clarity,
\begin{equation}
    \dot{\mathbf{C}} = \mathbf{F}^T\mathbf{L}^T\mathbf{F} + \mathbf{F}^T\mathbf{L}\mathbf{F} = \mathbf{F}^T(\mathbf{L}^T + \mathbf{L})\mathbf{F} = 2\mathbf{F}^T\mathbf{D}\mathbf{F} = \mathbf{F}^T\mathbf{A}\_1\mathbf{F},
\end{equation}
where $\mathbf{A}\_1 = 2\mathbf{D}$ is the first Rivlin-Ericksen tensor. Differentiating $\dot{\mathbf{C}}$, we obtain
\begin{equation}
    \begin{split}
    \ddot{\mathbf{C}} &= \dot{\mathbf{F}}^T\mathbf{A}\_1\mathbf{F} + \mathbf{F}^T\dot{\mathbf{A}}\_1\mathbf{F} + \mathbf{F}^T\mathbf{A}\_1\dot{\mathbf{F}} \\\\
    &= \mathbf{F}^T\mathbf{L}^T\mathbf{A}\_1\mathbf{F} + \mathbf{F}^T\dot{\mathbf{A}}\_1\mathbf{F} + \mathbf{F}^T\mathbf{A}\_1\mathbf{L}\mathbf{F} \\\\
    &= \mathbf{F}^T(\dot{\mathbf{A}}\_1 + \mathbf{L}^T\mathbf{A}\_1 + \mathbf{A}\_1\mathbf{L})\mathbf{F} \\\\
    &= \mathbf{F}^T\mathbf{A}\_2\mathbf{F},
    \end{split}
\end{equation}
where $\mathbf{A}\_2 = \dot{\mathbf{A}}\_1 + \mathbf{L}^T\mathbf{A}\_1 + \mathbf{A}\_1\mathbf{L}$. If we were to differentiate $\ddot{\mathbf{C}}$ yet again, we would find that
\begin{equation}
    \dddot{\mathbf{C}} = \mathbf{F}^T(\dot{\mathbf{A}}\_2 + \mathbf{L}^T\mathbf{A}\_2 + \mathbf{A}\_2\mathbf{L})\mathbf{F} = \mathbf{F}^T\mathbf{A}\_3\mathbf{F}.
\end{equation}
Thus we have stumbled upon a recursion relation,
\begin{equation}
    \overset{(\alpha+1)}{\mathbf{C}} = \mathbf{F}^T\mathbf{A}\_{\alpha+1}\mathbf{F},
\end{equation}
where $\mathbf{A}\_{\alpha+1} = \dot{\mathbf{A}}\_\alpha + \mathbf{L}^T\mathbf{A}\_\alpha + \mathbf{A}\_\alpha\mathbf{L} = \overset{\triangle}{\mathbf{A}}$ (for $\alpha \geq 1$), are known as the Rivlin-Ericksen tensors, with $\mathbf{A}\_1 = 2\mathbf{D}$.

One should find that $\mathbf{A}\_\alpha$ is symmetric and objective in the usual sense, such that $\mathbf{A}\_\alpha^T = \mathbf{A}\_\alpha$ and $\mathbf{A}\_\alpha^+ = \mathbf{Q}\mathbf{A}\_\alpha\mathbf{Q}^T$. As an aside, one may start with an alternative definition of the Rivlin-Ericksen tensor, $\mathbf{A} = g\_{ij} \\, \mathbf{g}^i \otimes \mathbf{g}^j$, and find that the recursion relation falls out immediately in tandem with the representation of $\mathbf{C}$ as in (13). In this case, we would have
\begin{equation}
    \mathbf{A}\_\alpha = \overset{(\alpha)}{g\_{ij}} \\, \mathbf{g}^i \otimes \mathbf{g}^j = \overset{(\alpha)}{g\_{ij}}(\mathbf{F}^{-T}\mathbf{G}^i) \otimes (\mathbf{F}^{-T}\mathbf{G}^j) = \mathbf{F}^{-T}[\overset{(\alpha)}{g\_{ij}} \\, \mathbf{G}^i \otimes \mathbf{G}^j]\mathbf{F}^{-1} = \mathbf{F}^{-T}\overset{(\alpha)}{\mathbf{C}}\mathbf{F}^{-1}.
\end{equation}

## 3. Viscoelastic Fluid Models

### 3.1 Reiner-Rivlin Fluids

The academic literature for continuum mechanics in the mid to late 20th century comprised of contributors with pretty contentious writing styles. Published papers in well accredited journals often read as hit pieces against an author's contemporaries, and Rivlin was certainly no exception to that. In a conference paper nonchalantly titled "Some Comments on the Mechanics of Viscoelastic Fluids" [2], Rivlin would provide a recounting of the evolution of the continuum mechanical theory for viscoelastic fluids. After motivating a discussion on normal stress effects observed in viscoelastic fluids through early experimental work, he would trace the origins at the first attempts to create constitutive equations to model these fluids. Markus Reiner was among the first with a paper he published in 1945 that provided a theory for dilatant materials as to explain the "wet sand effect." And while Rivlin himself states that "much of Reiner's work is incorrect," Reiner would ultimately provide a constitutive law that provided a good basis for the theory in the years that followed. Reiner initially forms his theory by representing the rate of deformation tensor $\mathbf{D}$ as an isotropic tensor polynomial of the Cauchy stress tensor, $\mathbf{T}$, that is:
\begin{equation}
    \mathbf{D} = a\_0\mathbf{I} + a\_1\mathbf{T} + \ldots + a\_n\mathbf{T}^n + \ldots,
\end{equation}
where the $a$'s are functions of the principal invariants of $\mathbf{T}$,
\begin{equation}
    I\_1 = \operatorname{tr}(\mathbf{T}), \quad I\_2 = \frac{1}{2}[(\operatorname{tr}(\mathbf{T}))^2 - \operatorname{tr}(\mathbf{T}^2)], \quad I\_3 = \det \mathbf{T}.
\end{equation}
From here, he uses the Cayley-Hamilton theorem to determine the characteristic equation for the Cauchy stress to be
\begin{equation}
    \mathbf{T}^3 - I\_1\mathbf{T}^2 + I\_2\mathbf{T} - I\_3\mathbf{I} = \mathbf{0},
\end{equation}
and thereby eliminating all powers of $\mathbf{T}$ higher than two from (21). Thus obtaining,
\begin{equation}
    \mathbf{D} = b\_0\mathbf{I} + b\_1\mathbf{T} + b\_2\mathbf{T}^2,
\end{equation}
where the $b$'s are again functions of the principal invariants. Reiner goes on to elaborate that if the stress field $\mathbf{T}$ corresponds to a simple shear in cartesian coordinates, only the $T\_{21}$ component would be nonzero. Then, from (22) obtains expressions for the components of $\mathbf{D}$. The major mistake Reiner makes in his argument is enforcing a physical condition that one of the constants in the diagonal components of $\mathbf{D}$ must be 0 because "it was inconceivable that a shearing force could result in elongational flows." Reiner also formulated his constitutive equation in inverse form through a similar assumption as in (21), only here interchanging the roles of $\mathbf{T}$ and $\mathbf{D}$. He thus obtains an expression for the Cauchy stress in the form,
\begin{equation}
    \mathbf{T} = c\_0\mathbf{I} + c\_1\mathbf{D} + c\_2\mathbf{D}^2,
\end{equation}
where the $c$'s are functions of the principal invariants of $\mathbf{D}$.

Rivlin would eventually involve himself in developing a theory for viscoelastic fluids some time after being told about the normal stress effects observed in related experimental work. Influenced by his work in finite elasticity where normal stresses were associated with simple shear, he realized the same should be true for viscoelastic fluids and that there should be a formal relationship between the two theories. Around the fall of 1946, he began creating a constitutive law for viscoelastic fluids based on the assumption that the Cauchy stress is only a function of the velocity gradients and that the fluid is isotropic and incompressible. This led to a similar equation that Reiner determined, taking the form
\begin{equation}
    \mathbf{T} = -p\mathbf{I} + c\_1\mathbf{D} + c\_2\mathbf{D}^2,
\end{equation}
where $p$ is an arbitrary hydrostatic pressure and as usual, $c\_1$ and $c\_2$ are functions of the principal invariants of $\mathbf{D}$. This equation is effectively a special case of the Reiner constitutive equation when the fluid is incompressible, but the equations themselves were founded on different assumptions. Enforcing the incompressibility condition would allow Rivlin to solve simple flow problems with (26), which became known as the Reiner-Rivlin equation. One problem with this equation was that it did not consider that the Cauchy stress could depend on variables beyond the velocity gradient. Rivlin initially argued that for the flows considered, any element of the fluid was subject to constant shearing flow, which was superposed by a constant angular velocity, so it was okay to neglect acceleration and higher rate gradients in the constitutive equation. This, however, turned out to be incorrect as pointed out by Oldroyd and can be seen through a rudimentary counterexample with rectilinear shearing flow. While this model accurately describes fluids under steady elongational flows, it fails to describe the dominant normal stress differences and therefore cannot be used in flows where this factor is important. Furthermore, it is not a realistic description of the transient response of polymer fluids as when the motion ceases, the shear stresses vanish, contrary to what is observed.

### 3.2 Oldroyd's Developments

In 1950, Oldroyd heavily employed a convected coordinate system to guarantee objectivity in the constitutive laws he created for the rheological equations of state. He provided a number of constitutive equations in this manner, two among which were the Oldroyd-A and Oldroyd-B models [3], which took the forms
\begin{equation}
    \mathbf{T} + \lambda\_1\overset{\triangle}{\mathbf{T}} = 2\eta\_0(\mathbf{D} + \lambda\_2\overset{\triangle}{\mathbf{D}}),
\end{equation}
\begin{equation}
    \mathbf{T} + \lambda\_1\overset{\nabla}{\mathbf{T}} = 2\eta\_0(\mathbf{D} + \lambda\_2\overset{\nabla}{\mathbf{D}}),
\end{equation}
where $\overset{\triangle}{\mathbf{T}}$, $\overset{\triangle}{\mathbf{D}}$ and $\overset{\nabla}{\mathbf{T}}$, $\overset{\nabla}{\mathbf{D}}$ are the lower and upper-convected rates of the Cauchy stress and rate of deformation tensors respectively. The lower-convected rate takes the same form as the Rivlin-Ericksen tensor and for an arbitrary tensor, $\mathbf{A}$, the upper-convected time derivative takes the form,
\begin{equation}
    \overset{\nabla}{\mathbf{A}} = \dot{\mathbf{A}} - \mathbf{L}\mathbf{A} - \mathbf{A}\mathbf{L}^T.
\end{equation}
Rivlin notes that Oldroyd unfortunately based his subsequent work on a constitutive equation that, while it has the proper behavior with respect to superposed rigid body motion (SPRBM) and is appropriate for an isotropic fluid, it "does not have the merit of being simple from the point of view of calculation." I can only assume that Rivlin here is referring to the 8-constant viscoelastic fluid model Oldroyd developed in 1958 [4] which looks like
\begin{equation}
    \begin{split}
    \boldsymbol{\tau} &+ \lambda\_1\overset{\circ}{\boldsymbol{\tau}} + \frac{\mu\_0}{2}\operatorname{tr}(\boldsymbol{\tau}) \\, \mathbf{A}\_1 - \frac{\mu\_1}{2}\big(\boldsymbol{\tau}\mathbf{A}\_1 + \mathbf{A}\_1\boldsymbol{\tau}\big) + \frac{\nu\_1}{2}\operatorname{tr}(\boldsymbol{\tau}\mathbf{A}\_1) \\, \mathbf{I} \\\\
    &= \eta\_0\Big[\mathbf{A}\_1 + \lambda\_2\overset{\circ}{\mathbf{A}}\_1 - \mu\_2\mathbf{A}\_1^2 + \frac{\nu\_2}{2}\operatorname{tr}(\mathbf{A}\_1^2) \\, \mathbf{I}\Big].
    \end{split}
\end{equation}
Here, $\boldsymbol{\tau}$ is the "extra stress," that is $\mathbf{T} + p\mathbf{I} = \boldsymbol{\tau}$ and $\mathbf{A}\_1$ is the first Rivlin-Ericksen tensor. For an arbitrary tensor, $\mathbf{A}$, the corotational rate takes the form,
\begin{equation}
    \overset{\circ}{\mathbf{A}} = \dot{\mathbf{A}} - \mathbf{W}\mathbf{A} + \mathbf{A}\mathbf{W},
\end{equation}
where $\mathbf{W} = \frac{1}{2}(\mathbf{L} - \mathbf{L}^T)$ is the vorticity tensor. Note that the equation does not enforce incompressibility such that $\operatorname{tr}(\mathbf{L}) = 0$, nor is it known apriori that $\boldsymbol{\tau}$ is purely deviatoric as it is dependent on both the first Rivlin-Ericksen tensor and its corotational rate. Hence, $\boldsymbol{\tau}$ is not necessarily traceless unless the pressure is chosen with respect to be the mean normal stress, *i.e.* $p = -\frac{1}{3}\operatorname{tr}(\mathbf{T})$. The problem with this equation is twofold; the 8 constants must be found experimentally and the model itself is too restrictive to describe real materials over a wide range of the "shear-rates". Exact analytical solutions are known for some simple flows [5], but general flows remain difficult to solve.

### 3.3 Rivlin-Ericksen Fluids

In 1952, Rivlin was asked to head a small group at the Naval Research Laboratory, which included Ericksen and Toupin. It was here that he began construction on a continuum mechanical theory with Ericksen that wasn't published until 1955 (this being the Stress-Deformation Relations for Isotropic Materials paper). In that paper, they made the constitutive assumption that in a viscoelastic material (either fluid or solid), the Cauchy stress depends on the deformation gradients, the velocity gradients, the acceleration gradients, and so on. Hence, they postulated that the Cauchy stress should be related to a function such that
\begin{equation}
    \mathbf{T} = \mathbf{f}(\mathbf{F}, \mathbf{L}, \dot{\mathbf{L}}, \ldots, \overset{(\alpha)}{\mathbf{L}}),
\end{equation}
where $\mathbf{F}$ is the deformation gradient of the material, $\mathbf{L}$ is the velocity gradient, $\dot{\mathbf{L}}$ is the acceleration gradient, *etc.*

In the case when the fluid is incompressible, the constitutive equation (32) is replaced by
\begin{equation}
    \mathbf{T} = \mathbf{f}(\mathbf{F}, \mathbf{L}, \dot{\mathbf{L}}, \ldots, \overset{(\alpha)}{\mathbf{L}}) - p\mathbf{I},
\end{equation}
where $p$ denotes an arbitrary hydrostatic pressure. Then by invoking that the constitutive equation be invariant under SPRBM and supposing that the material is isotropic, they found that this upheld a restriction that $\mathbf{f}$ is an isotropic tensor function dependent on the right Cauchy-Green tensor $\mathbf{C}$ and the Rivlin-Ericksen tensors $\mathbf{A}\_1, \ldots, \mathbf{A}\_\alpha$. In specializing their result to the case when the incompressible, isotropic material is a fluid, they postulate that the deformation gradient is omitted from the constitutive equation with the reasoning that "a fluid should not involve the deformation from any initial state explicitly." Meaning that $\mathbf{f}$ is a function of the Rivlin-Ericksen tensors only,
\begin{equation}
    \mathbf{T} = -p\mathbf{I} + \mathbf{f}(\mathbf{A}\_1, \ldots, \mathbf{A}\_n).
\end{equation}
They attempted to write out $\mathbf{f}$ in a canonical form which exploits the isotropy of the material, which led to Rivlin to realizing that a better procedure would be to assume a polynomial dependence of $\mathbf{f}$ on the Rivlin-Ericksen tensors, which can be expressed as
\begin{equation}
    \mathbf{f} = \sum\_\alpha \mu\_\alpha(\mathbf{\Pi}\_\alpha + \mathbf{\Pi}^\*\_\alpha),
\end{equation}
where the tensors $\mathbf{\Pi}\_\alpha$ are the products formed from the Rivlin-Ericksen tensors, $\mathbf{\Pi}^\*\_\alpha$ is the transpose of $\mathbf{\Pi}$, and $\mu\_\alpha$ is a polynomial in traces of products formed from the Rivlin-Ericksen tensors. At this point, the main objective became to remove any redundant terms, a problem which was not fully resolved until a decade later with the aid of G.F. Smith. In the 1955 paper, Rivlin was able to show that when $\alpha = 2$, the independent variables are only the first two Rivlin-Ericksen tensors, and $\mathbf{f}$ can be written in the form,
\begin{equation}
    \begin{split}
    \mathbf{f} = \\; &\mu\_0\mathbf{I} + \mu\_1\mathbf{A}\_1 + \mu\_2\mathbf{A}\_2 + \mu\_3\mathbf{A}\_1^2 + \mu\_4\mathbf{A}\_2^2 + \mu\_5(\mathbf{A}\_1\mathbf{A}\_2 + \mathbf{A}\_2\mathbf{A}\_1) + \\\\
    &\mu\_6(\mathbf{A}\_1^2\mathbf{A}\_2 + \mathbf{A}\_2\mathbf{A}\_1^2) + \mu\_7(\mathbf{A}\_1\mathbf{A}\_2^2 + \mathbf{A}\_2^2\mathbf{A}\_1) + \mu\_8(\mathbf{A}\_1^2\mathbf{A}\_2^2 + \mathbf{A}\_2^2\mathbf{A}\_1^2),
    \end{split}
\end{equation}
where the $\mu$'s are functions of the principal invariants of the Rivlin-Ericksen tensors,
\begin{equation}
    \begin{split}
    &\operatorname{tr}(\mathbf{A}\_1), \\; \operatorname{tr}(\mathbf{A}\_2), \\; \operatorname{tr}(\mathbf{A}\_1^2), \\; \operatorname{tr}(\mathbf{A}\_2^2), \\; \operatorname{tr}(\mathbf{A}\_1^3), \\; \operatorname{tr}(\mathbf{A}\_2^3), \\\\
    &\quad \operatorname{tr}(\mathbf{A}\_1\mathbf{A}\_2), \\; \operatorname{tr}(\mathbf{A}\_1^2\mathbf{A}\_2), \\; \operatorname{tr}(\mathbf{A}\_1\mathbf{A}\_2^2), \\; \operatorname{tr}(\mathbf{A}\_1^2\mathbf{A}\_2^2).
    \end{split}
\end{equation}
Rivlin was able to use this constitutive equation to calculate forces for several flows, in part due to the fact that for viscometric flows (*i.e.* specialized, laminar shear flows), all of the Rivlin-Ericksen tensors except for $\mathbf{A}\_1$ and $\mathbf{A}\_2$ vanish, resulting in the form for $\mathbf{f}$ to be that given in (36).

### 3.4 Simple and Higher-Order Fluids

There are several ways to interpret and define a simple fluid, but perhaps the most intuitive way is to connect it to the idea of local actions for material points in a body. One consequence of a 'simple fluid' is that in a viscometric flow, the local velocity gradient governs the viscosity for the fluid as higher spatial derivatives are not relevant. And in terms of the microstructure, a simple fluid can be defined as one in which the microstructure is small compared with the distance over which the stress state changes. Furthermore, a simple fluid assumes a restriction to local interactions between particles in the fluid. In effect, this allows us to replace the complete description of the history of all particle motions by the history of $\mathbf{C}$. As such, a simple fluid sets the extra stress $\mathbf{T} + p\mathbf{I}$ as a functional of the history of the right Cauchy-Green tensor. That is, the extra stress depends on the entire past history of $\mathbf{C}$,
\begin{equation}
    \mathbf{T} + p\mathbf{I} = \underset{t^\prime=-\infty}{\overset{t^\prime=t}{\mathscr{F}}} \left[\mathbf{C}(t^\prime)\right].
\end{equation}

For a sufficiently smooth motion, one can replace $\mathbf{C}(t^\prime)$ in (38) by a Rivlin-Ericksen expansion in terms of the Rivlin-Ericksen tensors. As previously mentioned, in viscometric flows, the series terminates exactly and all terms $\mathbf{A}\_3$ and higher vanish, though this does not occur in general flows. If the material has a "time of memory" or time constant $\lambda$, and we are concerned with flows where all higher terms than the first $n$ can be neglected, the history functional of $\mathbf{C}$ over $t^\prime$ can be replaced by a function of the first $n$ coefficient expansion. Meaning,
\begin{equation}
    \mathbf{T} + p\mathbf{I} = \frac{\eta\_0}{\lambda}\mathbf{f}(\lambda\mathbf{A}\_1, \\; \lambda^2\mathbf{A}\_2, \ldots, \lambda^n\mathbf{A}\_n).
\end{equation}
The function is made dimensionless by the factor $\frac{\eta\_0}{\lambda}$. When the function is expanded in terms of $\lambda$, we obtain the following order-fluid results:
\begin{equation}
    \mathbf{T} + p\mathbf{I} = \mathbf{0} \quad \text{(zero-order or Euler flow)}.
\end{equation}
\begin{equation}
    \mathbf{T} + p\mathbf{I} = \eta\_0\mathbf{A}\_1 \quad \text{(first-order or Newtonian flow)}.
\end{equation}
Here, the first-order expansion is made to begin with $\lambda\mathbf{A}\_1$, so that there is a concrete meaning for $\eta\_0$. A **second-order fluid** contains terms of $\lambda\mathbf{A}\_1, \lambda^2\mathbf{A}\_1^2$, and $\lambda^2\mathbf{A}\_2$, and it is written as
\begin{equation}
    \mathbf{T} + p\mathbf{I} = \eta\_0\mathbf{A}\_1 + (\nu\_1(0) + \nu\_2(0))\mathbf{A}\_1^2 - \frac{1}{2}\nu\_1(0)\mathbf{A}\_2.
\end{equation}
Here, $\nu\_1$ and $\nu\_2$ are the first and second normal stress coefficients, determined from viscometric experiments. If one wishes, they can find a form for a third-order fluid to include the third Rivlin-Ericksen tensor, but this yields rather intractable results as it is not possible to experimentally determine the 6 parameters from this expansion.

It is important to note that the constitutive equation for second-order fluids are presented as a relation that apply to a special class of motions, and not as a model to define a particular class of materials. It is essential to be aware that none of these models may be applicable to *all* states of motions of any particular fluid. Many forms of constitutive equations can be valid to describe the behavior of one fluid in one circumstance, and another constitutive equation may describe the behavior of many fluids in one particular kind of motion. There is a range of applicability to the mathematical models that can be used to describe viscoelastic fluids, but it is up to the individual to determine their usefulness.

## 4. Addendum: Thermodynamic Considerations

As in (39), if we look at results that follow from asymptotic approximations when a given flow with history $\mathbf{C}(t^\prime)$ is retarded, we obtain the results for *fluids of grade n* [6] (not too dissimilar to fluids of *order n*). Then, for incompressible fluids of grade n, the constitutive equation is given by
\begin{equation}
    \mathbf{T} = -p\mathbf{I} + \sum\_{i\_1,\ldots,i\_t} \mathbf{f}\_{i\_1,\ldots,i\_t}(\mathbf{A}\_{i\_1}, \ldots, \mathbf{A}\_{i\_t}).
\end{equation}
These are a subclass of fluids of complexity n, as presented in (34), where fluids of order 1, 2, and 3 have constitutive assumptions of the forms:
\begin{equation}
    \begin{split}
    \mathbf{T} &= -p\mathbf{I} + \mu\mathbf{A}\_1, \\\\
    \mathbf{T} &= -p\mathbf{I} + \mu\mathbf{A}\_1 + \alpha\_1\mathbf{A}\_2 + \alpha\_2\mathbf{A}\_1^2, \\\\
    \mathbf{T} &= -p\mathbf{I} + \mu\mathbf{A}\_1 + \alpha\_1\mathbf{A}\_2 + \alpha\_2\mathbf{A}\_1^2 + \beta\_1\mathbf{A}\_3 \\\\
    &\quad + \beta\_2[\mathbf{A}\_1\mathbf{A}\_2 + \mathbf{A}\_2\mathbf{A}\_1] + \beta\_3(\operatorname{tr}(\mathbf{A}\_1^2))\mathbf{A}\_2,
    \end{split}
\end{equation}
where $\mu, \\, \alpha\_1, \\, \alpha\_2, \\, \beta\_1, \\, \beta\_2, \\, \beta\_3$ are the (possibly temperature dependent) material moduli. These constitutive functions can be considered successive approximations to the response functional of a simple fluid in the sense of retardation, or they can be considered exact models for some fluids, as $(44)\_1$ does for the classic Navier-Stokes equations.

When the constitutive equation $(44)\_2$ is posited as an exact model, it has been shown that the Clausius-Duhem inequality paired with the assumption that the Helmholtz free energy is a minimum in equilibrium requires the material moduli to satisfy $\mu \geq 0, \\, \alpha\_1 \geq 0, \\, \alpha\_1 + \alpha\_2 = 0$ [7]. This was a rather divisive conclusion as early experiments on non-Newtonian fluids by rheologists had not confirmed these restrictions on $\alpha\_1$ and $\alpha\_2$, suggesting that the fluids that had been tested are not second-order fluids, but have different characterizations in their constitutive structure. There was still the possibility that for those fluids a retarded approximation of the form $(44)\_2$ could hold with $\alpha\_1 < 0$ and $\alpha\_1 \neq -\alpha\_2$, but here the interpretation and application that it serves as an exact model, valid for all flows, is not possible. This issue was further deepened through the results found in Fosdick and Rajagopal's paper in 1979, where if one assumes that $(44)\_2$ is an exact model with the conditions that $\mu > 0, \\, \alpha\_1 < 0$, and $\alpha\_1 + \alpha\_2 \neq 0$, certain behavior must occur which is not expected for any rheological fluid [8]. The issue regarding the thermodynamic restrictions imposed on second-order fluids had been a notable point of controversy during the 60s that was debated even up until the 90s. Coleman and Markovitz had asserted that $\alpha\_1$ should be negative in accordance to the aforementioned experiments done on polymer fluids, if they *were* assumed to be second-order fluids. Truesdell had also supported the notion that $\alpha\_1 < 0$ based on the arguments which regarded second-order fluids as "fluids of convected elasticity."

However, not long after, Coleman, Duffin, and Mizel had shown that $\alpha\_1 < 0$ yields unbounded behavior for nontrivial solutions in shearing flows of second-order fluids. Furthermore, following their paper on second-order fluids, Fosdick and Rajagopal investigated what restrictions must be upheld for third-order fluids and found that $\alpha\_1$ must be non-negative as in the case for second-order fluids [9]. From there on, the general consensus began to shift towards $\alpha\_1$ being non-negative, and the polymers studied in early experiments likely do not belong to the class of second-order fluids. Further studies have successfully applied the (adjusted) constitutive equations for second-order fluids to polycrystalline ice [10] and glaciers [11].

It is worth noting that in the paper on third-order fluids by Fosdick and Rajagopal, they derived the results for an $n$-th order fluid to be compatible with thermodynamics. It is possible to use these results to obtain the restrictions for fourth and higher-order fluids to be thermodynamically consistent. Although it is not typical, some rheologists have investigated constitutive equations dependent on higher Rivlin-Ericksen tensors to try to model fluids sensitive to higher rate effects (such as shear-thinning or shear-thickening) not present in lower-order fluid models.

# References
[1] James Casey. A discussion of multiplicative decompositions and strain measures. *Journal of Elasticity*, 151(1):89--106, 2022.

[2] R. S. Rivlin. Some comments on the mechanics of viscoelastic fluids. In P. G. Glockner, editor, *Proceedings of the Third Canadian Congress of Applied Mechanics*, pages 39--58. University of Calgary, 1971.

[3] Roger I Tanner. *Engineering rheology*, volume 52. OUP Oxford, 2000.

[4] James G Oldroyd. Non-Newtonian effects in steady motion of some idealized elastico-viscous liquids. *Proceedings of the Royal Society of London. Series A. Mathematical and Physical Sciences*, 245(1241):278--297, 1958.

[5] Alan Jeffrey Giacomin and Chaimongkol Saengow. Ongoing relevance of Oldroyd 8-constant fluids. *Journal of Non-Newtonian Fluid Mechanics*, 299:104653, 2022.

[6] Clifford Truesdell and Walter Noll. The non-linear field theories of mechanics. In *The non-linear field theories of mechanics*, pages 1--579. Springer, 2004.

[7] J Ernest Dunn and Roger L Fosdick. Thermodynamics, stability, and boundedness of fluids of complexity 2 and fluids of second grade. *Archive for Rational mechanics and Analysis*, 56(3):191--252, 1974.

[8] RL Fosdick and KR Rajagopal. Anomalous features in the model of "second order fluids". *Archive for Rational Mechanics and Analysis*, 70(2):145--152, 1979.

[9] RL Fosdick and KR Rajagopal. Thermodynamics and stability of fluids of third grade. *Proceedings of the Royal Society of London. A. Mathematical and Physical Sciences*, 369(1738):351--377, 1980.

[10] Quan-Xin Sun. On two special rivlin-ericksen fluid models generalizing glen's flow law for polycrystalline ice. 1987.

[11] Patrick Riesen, Kolumban Hutter, and Martin Funk. A viscoelastic rivlin-ericksen material model applicable to glacier ice. *Nonlinear Processes in Geophysics*, 17(6):673--684, 2010.
