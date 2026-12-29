# Runs one machine's or one pilot's file inside Blender; see tools/blender.js.
import json, os, runpy, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.dont_write_bytecode = True
runpy.run_path(os.path.join(HERE, json.load(open(sys.argv[sys.argv.index('--job') + 1]))['file']), run_name='__main__')
