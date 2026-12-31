cd /tmp/s; [ -z "$1" ] && set -- k_snow k_guren k_sakura k_neko k_kikou k_ou k_veil k_line k_term
echo "$@" | tr ' ' '\n' | xargs -P4 -I{} sh -c '/tmp/v/bin/python skins.py {} '"$M"' > out/{}.log 2>&1 || (echo FAIL {}; tail -4 out/{}.log)'
