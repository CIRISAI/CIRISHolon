//! The layout (stake section 5): L1, the fallback fixed before any data, and the coupling
//! layout built from P0's clusters by the staked rules 1 to 8.

/// The campaign's committed seed: the first eight bytes of the frozen stake's sha256
/// (`a96706de289d5455...`, `conformance/omega/ARRAY_DRIVE1_STAKE.md` at 28f36192).
pub const SEED: u64 = 0xa96706de289d5455;

#[derive(Clone, Debug, PartialEq)]
pub enum Kind {
    L1,
    Coupling { k: usize },
}

#[derive(Clone, Debug)]
pub struct Layout {
    pub kind: Kind,
    pub n_sm: usize,
    pub source: Vec<usize>,
    pub outside_left: Vec<usize>,
    pub inside: Vec<usize>,
    pub outside_right: Vec<usize>,
    pub near_walls: Vec<usize>,
    pub far_walls: Vec<usize>,
    pub interior: Vec<usize>,
    pub far8: Vec<usize>,
    pub far4: Vec<usize>,
    /// Distance of every SM from the source (L1: s - 3; coupling: rank, 1 most coupled).
    pub dist: Vec<f64>,
    /// The block edge from which R-REFL's echo lag is counted: L1 28; coupling: the block's
    /// smallest rank.
    pub block_near_edge: f64,
}

impl Layout {
    /// Layout L1 for `N_SM = 76` (stake section 5, the table).
    pub fn l1(n_sm: usize) -> Result<Self, String> {
        if n_sm != 76 {
            return Err(format!(
                "N_SM = {n_sm}: L1 is staked for 76 with a scaling rule; this build implements the 76 table only"
            ));
        }
        let inside = vec![30, 31, 33, 34, 35, 37, 38, 39, 41, 42, 43, 45, 46, 47, 48, 49];
        Ok(Layout {
            kind: Kind::L1,
            n_sm,
            source: (0..=3).collect(),
            outside_left: (6..=25).collect(),
            inside,
            outside_right: (54..=65).collect(),
            near_walls: vec![28, 29],
            far_walls: vec![50, 51],
            interior: vec![32, 36, 40, 44],
            far8: (68..=75).collect(),
            far4: (72..=75).collect(),
            dist: (0..n_sm).map(|s| s as f64 - 3.0).collect(),
            block_near_edge: 25.0, // SM 28 at distance 28 - 3
        })
    }

    pub fn walls(&self) -> Vec<usize> {
        self.near_walls.iter().chain(self.far_walls.iter()).copied().collect()
    }

    /// Every sensor SM of the layout that enters a read (source SMs excluded).
    pub fn sensors(&self) -> Vec<usize> {
        let mut v: Vec<usize> = self
            .outside_left
            .iter()
            .chain(self.inside.iter())
            .chain(self.outside_right.iter())
            .copied()
            .collect();
        v.sort();
        v
    }

    /// The minimum counts that scale with the layout (stake section 5 (ii)):
    /// (G-WAVE outside-left, NOREAD outside-left, NOREAD inside, method outside, method inside).
    pub fn minimums(&self) -> (usize, usize, usize, usize, usize) {
        match self.kind {
            Kind::L1 => (12, 10, 6, 10, 6),
            Kind::Coupling { .. } => {
                let o = self.outside_left.len();
                let i = self.inside.len();
                let g = (0.6 * o as f64).ceil() as usize;
                let h = (o as f64 / 2.0).ceil() as usize;
                let q = (3.0 * i as f64 / 8.0).ceil() as usize;
                (g, h, q, h, q)
            }
        }
    }

    pub fn to_json(&self) -> serde_json::Value {
        serde_json::json!({
            "kind": match self.kind { Kind::L1 => "L1".to_string(), Kind::Coupling { k } => format!("coupling k={k}") },
            "source": self.source, "outside_left": self.outside_left, "inside": self.inside,
            "outside_right": self.outside_right, "near_walls": self.near_walls, "far_walls": self.far_walls,
            "interior": self.interior, "far8": self.far8, "far4": self.far4,
            "dist": self.dist, "block_near_edge": self.block_near_edge,
        })
    }
}

/// The coupling layout's restaging rules 1 to 8 (stake section 5 (ii)), given the clustering
/// (labels per SM over all `n_sm`) and the surrogate-floored correlation matrix `rho`, both
/// from P0's odd blocks. Returns Err(reason) where the stake says L1 stands.
pub fn coupling_layout(labels: &[usize], k: usize, rho: &[Vec<f64>], source: &[usize]) -> Result<Layout, String> {
    let n = labels.len();
    let mean_rho = |i: usize, set: &[usize]| -> f64 {
        let v: Vec<f64> = set.iter().filter(|&&j| j != i).map(|&j| rho[i][j]).collect();
        if v.is_empty() { f64::NAN } else { v.iter().sum::<f64>() / v.len() as f64 }
    };
    // Rule 1: the source cluster; distance = rank by mean rho with the source SMs.
    let mut cnt = vec![0usize; k];
    for &s in source {
        cnt[labels[s]] += 1;
    }
    let src_c = (0..k).max_by_key(|&c| (cnt[c], std::cmp::Reverse(c))).unwrap();
    let non_src: Vec<usize> = (0..n).filter(|i| !source.contains(i)).collect();
    let mut order = non_src.clone();
    order.sort_by(|&a, &b| mean_rho(b, source).partial_cmp(&mean_rho(a, source)).unwrap().then(a.cmp(&b)));
    let mut dist = vec![0.0f64; n];
    for (r, &i) in order.iter().enumerate() {
        dist[i] = (r + 1) as f64;
    }
    let members = |c: usize| -> Vec<usize> { (0..n).filter(|&i| labels[i] == c && !source.contains(&i)).collect() };
    let median_d = |c: usize| -> f64 {
        let mut v: Vec<f64> = members(c).iter().map(|&i| dist[i]).collect();
        v.sort_by(|a, b| a.partial_cmp(b).unwrap());
        if v.is_empty() { f64::NAN } else { v[v.len() / 2] }
    };
    let cluster_mean_rho_to = |c: usize, set: &[usize]| -> f64 {
        let m = members(c);
        let v: Vec<f64> = m.iter().map(|&i| mean_rho(i, set)).collect();
        v.iter().sum::<f64>() / v.len().max(1) as f64
    };
    // Rule 2: the far cluster: least coupled to the source SMs; tie -> larger median d.
    let others: Vec<usize> = (0..k).filter(|&c| c != src_c).collect();
    let far_c = *others
        .iter()
        .min_by(|&&a, &&b| {
            cluster_mean_rho_to(a, source)
                .partial_cmp(&cluster_mean_rho_to(b, source))
                .unwrap()
                .then(median_d(b).partial_cmp(&median_d(a)).unwrap())
        })
        .unwrap();
    // Rule 3: the block: the median of the remaining clusters by median d; even -> nearer.
    let mut rem: Vec<usize> = others.iter().copied().filter(|&c| c != far_c).collect();
    if rem.is_empty() {
        return Err("no cluster left for the block".into());
    }
    rem.sort_by(|&a, &b| median_d(a).partial_cmp(&median_d(b)).unwrap());
    let block_c = rem[(rem.len() - 1) / 2];
    let block = members(block_c);
    let far = members(far_c);
    // Rule 4: sizes (research lead's ruling on V5-4).
    if block.len() < 14 {
        return Err(format!("block cluster holds {} SMs (< 14): L1 stands", block.len()));
    }
    if far.len() < 8 {
        return Err(format!("far cluster holds {} SMs (< 8): L1 stands", far.len()));
    }
    // Rule 5: outside sensors.
    let bmin = block.iter().map(|&i| dist[i]).fold(f64::INFINITY, f64::min);
    let bmax = block.iter().map(|&i| dist[i]).fold(f64::NEG_INFINITY, f64::max);
    let pool: Vec<usize> = non_src.iter().copied().filter(|i| !block.contains(i) && !far.contains(i)).collect();
    let outside_left: Vec<usize> = pool.iter().copied().filter(|&i| dist[i] < bmin).collect();
    let outside_right: Vec<usize> = pool.iter().copied().filter(|&i| dist[i] > bmax).collect();
    if outside_left.len() < 12 {
        return Err(format!("{} outside-left sensors (< 12): L1 stands", outside_left.len()));
    }
    // Rule 6: walls.
    let mut by_left = block.clone();
    by_left.sort_by(|&a, &b| mean_rho(b, &outside_left).partial_cmp(&mean_rho(a, &outside_left)).unwrap().then(a.cmp(&b)));
    let near_walls: Vec<usize> = by_left[..2].to_vec();
    let right_set: Vec<usize> = outside_right.iter().chain(far.iter()).copied().collect();
    let mut cand: Vec<usize> = block.iter().copied().filter(|i| !near_walls.contains(i)).collect();
    cand.sort_by(|&a, &b| mean_rho(b, &right_set).partial_cmp(&mean_rho(a, &right_set)).unwrap().then(a.cmp(&b)));
    let far_walls: Vec<usize> = cand[..2].to_vec();
    // Rule 7: interior injectors: the 4 remaining block SMs least coupled outside the block.
    let outside_block: Vec<usize> = (0..n).filter(|i| !block.contains(i)).collect();
    let mut rest: Vec<usize> = block.iter().copied().filter(|i| !near_walls.contains(i) && !far_walls.contains(i)).collect();
    rest.sort_by(|&a, &b| mean_rho(a, &outside_block).partial_cmp(&mean_rho(b, &outside_block)).unwrap().then(a.cmp(&b)));
    let interior: Vec<usize> = rest[..4].to_vec();
    let inside: Vec<usize> = rest[4..].to_vec();
    // Rule 8: F8 and F4.
    let mut fsort = far.clone();
    fsort.sort_by(|&a, &b| mean_rho(a, &block).partial_cmp(&mean_rho(b, &block)).unwrap().then(a.cmp(&b)));
    let far8: Vec<usize> = fsort[..8].to_vec();
    let far4: Vec<usize> = far8[..4].to_vec();
    let s = |v: Vec<usize>| {
        let mut v = v;
        v.sort();
        v
    };
    Ok(Layout {
        kind: Kind::Coupling { k },
        n_sm: n,
        source: source.to_vec(),
        outside_left: s(outside_left),
        inside: s(inside),
        outside_right: s(outside_right),
        near_walls: s(near_walls),
        far_walls: s(far_walls),
        interior: s(interior),
        far8: s(far8),
        far4: s(far4),
        dist,
        block_near_edge: bmin,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn l1_adds_up() {
        let l = Layout::l1(76).unwrap();
        let mut all: Vec<usize> = l
            .source
            .iter()
            .chain(&l.outside_left)
            .chain(&l.inside)
            .chain(&l.outside_right)
            .chain(&l.near_walls)
            .chain(&l.far_walls)
            .chain(&l.interior)
            .chain(&l.far8)
            .copied()
            .collect();
        all.extend([4, 5, 26, 27, 52, 53, 66, 67]);
        all.sort();
        assert_eq!(all, (0..76).collect::<Vec<_>>());
        assert_eq!(l.inside.len(), 16);
        assert_eq!(l.outside_left.len(), 20);
    }

    #[test]
    fn coupling_rules_on_a_synthetic_matrix() {
        // 76 SMs in 5 bands along the index; coupling falls with |i - j|.
        let n = 76;
        let lab: Vec<usize> = (0..n).map(|i| (i * 5) / n).collect();
        let rho: Vec<Vec<f64>> =
            (0..n).map(|i| (0..n).map(|j| if i == j { 1.0 } else { 1.0 / (1.0 + (i as f64 - j as f64).abs()) }).collect()).collect();
        let l = coupling_layout(&lab, 5, &rho, &[0, 1, 2, 3]).unwrap();
        // the far cluster is the last band, the block a middle band
        assert!(l.far8.iter().all(|&i| i >= 61));
        assert_eq!(l.near_walls.len() + l.far_walls.len() + l.interior.len(), 8);
        assert!(l.inside.len() >= 4);
        assert!(l.outside_left.iter().all(|&i| l.dist[i] < l.block_near_edge));
    }
}
