# which run machines' branches have moved lately: name, commit, age
G="git -c gc.auto=0 -c maintenance.auto=false -C /home/user/cirisai/cirisholon"
for n in "$@"; do $G fetch -q origin claude/water-runs-$n:refs/remotes/origin/water-runs-$n 2>/dev/null; $G log -1 --format="$n %h %cd %s" --date=format:%H:%M origin/water-runs-$n | cut -c1-120; done
