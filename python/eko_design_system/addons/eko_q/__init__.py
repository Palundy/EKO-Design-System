"""
The EKO Q addon: the components that only the EKO Q application needs.
The Python counterpart of the PHP namespace `EKO\\DesignSystem\\Addons\\EkoQ`.
```python
from eko_design_system import DesignSystem
from eko_design_system.addons.eko_q import EkoQ, LocationCard, Modal, Table

DesignSystem.enable_addon(EkoQ)
```
With Flask, pass the addon to the extension instead (`EkoDesignSystem(app, addons = [EkoQ])`)
and use `{{ eko.eko_q.Table(...) }}` , `{{ eko.eko_q.LocationCard(...) }}` or `{{ eko.eko_q.Modal(...) }}` in templates.
"""
from .eko_q import EkoQ
from .location_card import LocationCard
from .modal import Modal
from .table import Table


__all__ = ["EkoQ", "LocationCard", "Modal", "Table"]
