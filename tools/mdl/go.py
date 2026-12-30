import sys,importlib
from core import *
for m in sys.argv[2:]:importlib.import_module(m)
import export;export.export(sys.argv[1],PARTS)
