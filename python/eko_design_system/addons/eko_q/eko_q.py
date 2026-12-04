from eko_design_system.addon import Addon


class EkoQ(Addon):
    """
    `EkoQ` describes the EKO Q addon: the components that only the EKO Q application needs,
    such as `Table`. Its CSS and JavaScript live in `assets/addons/eko-q/`, and its class names and tokens use the `ekoq-` prefix.
    Import it with `from eko_design_system.addons.eko_q import EkoQ`.

    Switch it on once, before the page head is rendered:
    ```python
    from eko_design_system import DesignSystem
    from eko_design_system.addons.eko_q import EkoQ

    DesignSystem.enable_addon(EkoQ)
    ```
    With Flask, pass it to the extension instead: `EkoDesignSystem(app, addons = [EkoQ])`.

    The Python counterpart of the PHP `EKO\\DesignSystem\\Addons\\EkoQ\\EkoQ`.
    """


    NAME: str = "eko-q"
    """The addon's name: its folder in `assets/addons/`, its CSS sub-layer and the prefix of its icon names."""

    STYLESHEETS: tuple[str, ...] = (
        "css/eko-q.css",
    )
    """The addon's stylesheet, linked after the core stylesheet."""

    SCRIPTS: tuple[str, ...] = (
        "js/table.js",
        "js/modal.js"
    )
    """The addon's scripts, loaded after the core scripts: the table's sorting and the modal's opening and closing."""
