import { getArraysCheckpointContent } from './arraysContent';
import { getHashingCheckpointContent } from './hashingContent';
import { getRecursionCheckpointContent } from './recursionContent';
import { getLinkedListCheckpointContent } from './linkedListContent';
import { getStackQueueCheckpointContent } from './stackQueueContent';
import { getTreesCheckpointContent } from './treesContent';
import { getGraphCheckpointContent } from './graphContent';
import { getDPCheckpointContent } from './dpContent';
import { getGreedyCheckpointContent } from './greedyContent';
import { getDsaSheetCheckpointContent } from './dsaSheetContent';
import { getOopsCheckpointContent } from './oopsContent';

import sheet from '../../../server/shared/striver/striverA2z.json';
import samples from '../../../server/shared/striver/striverCases.json';
import { methodSpec } from '../../../server/shared/striver/sheetStarter.mjs';

const sheetCheckpoint = {
  sheet_cp1:37, sheet_cp2:301, sheet_cp5:29, sheet_cp6:627, sheet_cp7:620, sheet_cp8:613,
  sheet_cp9:966, sheet_cp12:131, sheet_cp14:134, sheet_cp17:287, sheet_cp19:308,
  arr_cp8:29, arr_cp23:712,
  ll_cp2:624, ll_cp6:625, ll_cp7:628, ll_cp8:629, ll_cp9:626, ll_cp10:627,
  ll_cp11:618, ll_cp12:617, ll_cp13:621, ll_cp14:448, ll_cp15:620, ll_cp16:623,
  ll_cp17:619, ll_cp18:622, ll_cp19:609, ll_cp20:452, ll_cp21:610, ll_cp22:614,
  ll_cp23:615, ll_cp24:613, ll_cp25:612, ll_cp27:616, ll_cp28:611,
  tree_cp6:137, tree_cp7:133, tree_cp8:135, tree_cp9:134, tree_cp10:137, tree_cp11:133,
  tree_cp12:135, tree_cp13:135, tree_cp14:136, tree_cp15:131, tree_cp16:127, tree_cp17:130,
  tree_cp18:132, tree_cp19:129, tree_cp20:126, tree_cp21:116, tree_cp22:125, tree_cp23:124,
  tree_cp24:115, tree_cp25:123, tree_cp26:128, tree_cp27:122, tree_cp28:118, tree_cp29:119,
  tree_cp30:185, tree_cp31:121, tree_cp32:120, tree_cp33:117, tree_cp35:110, tree_cp36:109,
  tree_cp37:112, tree_cp39:486, tree_cp41:108, tree_cp44:104, tree_cp45:102, tree_cp46:105,
  tree_cp47:100, tree_cp48:106
};

function cleanStarter(text = '') {
  return text.split('\n').filter(line => !/^\s*(#include|import |from |using namespace|\/\/|# )/.test(line)).join('\n').trim();
}

// DSA Content Engine - Striver A2Z Aligned with 4 Unlockable Difficulty Levels per Topic
// Boilerplates are strictly minimal starters (only imports + class/function signatures) - NO solutions/loops prefilled.

export const getDsaLanguageContent = (topicTitle, languageKey = 'cpp', difficulty = 'beginner', useStriverAdvanced = false, dbYoutubeLink = '', dsaCourse = 'default', catalogOnly = false) => {
  const t = (topicTitle || '').toLowerCase();
  const lang = (languageKey || 'cpp').toLowerCase() === 'js' ? 'javascript' : (languageKey || 'cpp').toLowerCase();
  const diff = (difficulty || 'beginner').toLowerCase();

  // ─── STRIVER C++ VIDEO MAP ───
  const striverCppVideos = {
    overview:      'yVdKa8dnKiE', // Introduction to A2Z DSA
    basics:        'EAR7De6Goz4', // C++ Basics
    first_program: 'EAR7De6Goz4',
    conditionals:  'EAR7De6Goz4',
    patterns:      'tNm_NNSB3_w', // Patterns
    bitwise:       '5754S_j31A8', // Bit Manipulation Intro
    switch_case:   'EAR7De6Goz4',
    functions:     'EAR7De6Goz4',
    math:          'm8QD7aC4Fk0', // Basic Maths for DSA
    stl:           'okhdtEk1iKk', // C++ STL
    array:         '37E9ckMDdTk', // Intro to Arrays
    array_easy:    '37E9ckMDdTk',
    array_med:     'NWg38xWYzEg',
    array_hard:    'NWg38xWYzEg',
    hashing:       'm8QD7aC4Fk0', // Hashing L1
    recursion:     'yVdKa8dnKiE', // Recursion L1
    backtrack:     'Fg5x5y5D5yE', // N-Queens Recursion
    ll:            'LyuuqCVkP5I', // Linked List L1
    stack_q:       '0X-fV-1ir9c', // Stack & Queue L1
    tree:          'eKJrXBCRuNQ', // Tree Traversals
    bst:           'RuF7dPfj27Q', // BST Intro
    heap:          'HqPJF2L5h9U', // Heaps Intro (Babbar/General)
    trie:          'dBGUmUQhjaM', // Trie Intro
    graph:         'RpgyCJBbl5E', // Graph Intro
    dp:            'tyB0ztf0DNY', // DP Intro
    greedy:        'SmTow5Ht4iU'  // Greedy Intro
  };

  // ─── LOVE BABBAR VIDEO MAPS ──────────────────────────────────────────────────
  // Video IDs from actual playlist: PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA (149 videos)
  const babbarCppVideos = {
    overview:      'WQoB2z67hvY', // Lec 1: Intro to Programming & Flowcharts
    basics:        't6zLJOCVqD0', // Lec 2: Write Your First Program in C++
    first_program: 't6zLJOCVqD0', // Lec 2: Write Your First Program in C++
    conditionals:  'WR31ByTzAVQ', // Lec 3: If-Else, While loop & Patterns Part-1
    patterns:      'dr-pLeJBr38', // Lec 4: Solving Pattern Questions Part-2
    bitwise:       'yjdQHb2elqI', // Lec 5: Bitwise Operators, For Loops
    switch_case:   '8nNqk2NPbRA', // Lec 8: Switch Statement & Functions
    functions:     '8nNqk2NPbRA', // Lec 8: Switch Statement & Functions
    math:          'KdePjukNs98', // Lec 24: Basic Maths for DSA
    stl:           'WgMPrLX-zsA', // Lec 19: C++ STL in 1 Video
    array:         'sNrLlmOIn-c', // Lec 9: Introduction to Arrays in C++
    array_easy:    'oVa8DfUDKTw', // Lec 10: Solving LeetCode Questions [Arrays]
    array_med:     'MPvr-LmaZmA', // Lec 20: Solving LeetCode Questions [Arrays]
    array_hard:    'Z7_nMTHROZo', // Lec 21: Solving LeetCode Questions [Arrays]
    binary_search: 'YJeoQBevNVo', // Lec 12: Binary Search Explained
    bs_problems1:  'zD2Jg3alZV8', // Lec 13: Binary Search Interview Questions Set-1
    bs_problems2:  '6z2HK4o8qcU', // Lec 14: Binary Search Interview Questions Set-2
    bs_advanced:   'YTTdLgyqOLY', // Lec 15: Book Allocation || Aggressive Cows
    sorting:       'UdO2NeHB46c', // Lec 16: Selection Sort
    bubble_sort:   'zOhUavxlzw4', // Lec 17: Bubble Sort
    insertion_sort:'7kIVfVY6Axk', // Lec 18: Insertion Sort
    strings:       'Wdjr6uoZ0e0', // Lec 22: Char Arrays, Strings & LeetCode
    array_2d:      '1CdolnvxLs0', // Lec 23: Introduction to 2D Arrays
    pointers1:     'YHwEIfrXZgE', // Lec 25: Pointers Part-1
    pointers2:     'rlpw7oi-bpE', // Lec 26: Pointers Part-2
    pointers3:     'P0UsAxtXq2Y', // Lec 27: Double Pointers & MCQs
    memory:        'MMO2c57XHzM', // Lec 28: Reference Variable | Static vs Dynamic
    dynamic_mem:   'LlqgWQgm58g', // Lec 29: Dynamic Memory Allocation of 2D Arrays
    macros:        '0TEvaAiqo8Y', // Lec 30: Macros, Global Variables, Inline Functions
    hashing:       '7mUKGHznpfg', // Lec 78: Hashmaps in C++
    recursion:     '_-2u4EPHD88', // Lec 31: Learning Recursion Day-1
    recursion2:    'zg8Y1oE4qYQ', // Lec 32: Understanding Recursion Day-2
    recursion3:    'UntSI7G5h20', // Lec 33: Recursion and Binary Search Day-3
    recursion4:    'WyY2Af3k1xI', // Lec 34: Recursion with Strings Day-4
    merge_sort:    'cdHEpbBVjRM', // Lec 35: Merge Sort using Recursion Day-5
    quick_sort:    'sNaHN4tZmRk', // Lec 36: Quick Sort using Recursion Day-6
    subsets:       'V0IgCltYgg4', // Lec 37: Subsets/Subsequences of String
    phone_keypad:  'tWnHbSHwNmA', // Lec 38: Phone Keypad Problem
    permutations:  'va3NEycUxsg', // Lec 39: Permutations of a String
    backtrack:     'GqtyVD-x_jY', // Lec 40: Rat in a Maze Problem
    time_space_rec:'BYCeh76OASc', // Lec 41: Time & Space Complexity of Recursive Algorithms
    oops1:         'i_5pvt7ag7E', // Lec 42: OOPs Concepts Part-1
    oops2:         'b3GccK5_KSQ', // Lec 43: 4 Pillars of OOPs
    ll:            'q8gdBn9RPeI', // Lec 44: Linked List & its types
    ll_reverse:    'vqS1nVQdCJM', // Lec 45: Reverse LL & find Middle
    ll_kgroup:     'fi2vh0nQLi0', // Lec 46: Reverse LL in K group
    ll_loop:       'VxOFflTXlXo', // Lec 47: Detect & Remove Loop
    ll_duplicates: '7pgs-wT5d4c', // Lec 48: Remove Duplicates
    ll_merge_sort: 'ogmBt6f9hw8', // Lec 49: Merge 2 Sorted LL || Sort 0s,1s,2s
    ll_palindrome: 'aD7mBVnKFEU', // Lec 50: Check Palindrome in LL
    ll_add:        'HiRlTPf9aCg', // Lec 51: Add 2 Numbers represented by LL
    ll_clone:      '83mPr0i56Gg', // Lec 52: Clone a LL with Random Pointers
    ll_mergesort:  'rM5EEA_rbNY', // Lec 53: Merge Sort in Linked List
    stack_q:       '_6COl6V6mng', // Lec 54: Introduction to Stacks
    stack_intv:    'BmZnJehDzyU', // Lec 55: Stack Interview Questions
    stack_hist:    'lJLcqDsmYfg', // Lec 56: Largest Rectangular Area in Histogram
    stack_celeb:   '9u2BJfmWNEg', // Lec 57: Celebrity Problem & Max Rectangle
    stack_nstack:  'lrSXKLmnMV8', // Lec 58: N Stacks in an Array
    stack_design:  'OpwYmEBcPh0', // Lec 59: Design Special Stack
    queue:         'W7uB9-TKfTg', // Lec 60: Queues in C++
    queue_intv:    '_gJ3to4RyeQ', // Lec 61: Queue FAANG Interview Questions
    tree:          '5NiXlPrLslg', // Lec 62: Binary Trees & Traversals
    tree_intv1:    'nHMQ33LZ6oA', // Lec 63: Binary Tree FAANG Questions Part-1
    tree_intv2:    's1d8UGDCCN8', // Lec 64: Binary Tree FAANG Questions Part-2
    tree_intv3:    'QG0hE0R_ng4', // Lec 65: Binary Tree FAANG Questions Part-3
    tree_construct:'ffE1xj51EBQ', // Lec 66: Construct Binary Tree from Traversal
    tree_burn:     'XLdpy0_6MR4', // Lec 67: Min Time to Burn Binary Tree
    tree_morris:   '2BdY9fixMrM', // Lec 68: Morris Traversal & Flatten to LL
    bst:           'UeRUKRJvPa4', // Lec 69: BST & Implementation
    bst_intv1:     'pDURIj98e0I', // Lec 70: BST FAANG Questions Part-1
    bst_intv2:     'IGHyX15fLI8', // Lec 71: BST FAANG Questions Part-2
    bst_merge:     '18w8VduomfI', // Lec 72: Merge 2 BSTs
    bst_largest:   'fqx8z3VepMA', // Lec 73: Largest BST in Binary Tree
    heap:          'NKJnHewiGdc', // Lec 74: Heaps & Heap Sort & Priority Queue
    heap_intv1:    '_9F2VgZcvdw', // Lec 75: Heaps Interview Questions Part-1
    heap_intv2:    'eccAKrmffh8', // Lec 76: Heaps Interview Questions Part-2
    heap_intv3:    'RrxpTWqj97A', // Lec 77: Heaps Hard Interview Questions Part-3
    trie:          'Y6dOuGjwsxU', // Lec 79: Trie & its Implementation
    trie_lcp:      'VTr3Nh7BadI', // Lec 80: Longest Common Prefix
    trie_phone:    'SK2S5lQegVg', // Lec 81: Phone Directory Using Trie
    backtrack_rat: 'wjqSZy4pMT4', // Lec 82: Rat in Maze || Backtracking Day 1
    backtrack_nq:  '9wEwqNdOAVQ', // Lec 83: N-Queen Problem || Backtracking Day 2
    backtrack_sudoku:'8lWxaRviJBA', // Lec 84: Sudoku Solver || Backtracking Day 3
    graph:         'EaK6aslcC5g', // Lec 85: Introduction to Graphs
    graph_bfs:     'b5kij1Akf9I', // Lec 86: BFS Traversal in Graph
    graph_dfs:     'aJa3U-hydXc', // Lec 87: DFS Traversal in Graph
    graph_cycle_ud:'1cSzxlhxOw8', // Lec 88: Cycle Detection in Undirected Graphs
    graph_cycle_d: 'Tl5qbEmEQyY', // Lec 89: Cycle Detection in Directed Graphs
    graph_topo_dfs:'T_boOrr0rvk', // Lec 90: Topological Sort (DFS)
    graph_topo_bfs:'6XmzL04mlgQ', // Lec 91: Topological Sort (Kahn's Algorithm)
    graph_cycle_bfs:'X2_tYUuthH8', // Lec 92: Cycle Detection in Directed Graph (BFS)
    graph_short_ud:'abIEXKFpLNE', // Lec 93: Shortest Path in Undirected Graphs
    graph_short_dag:'P_bfy0LOU5g', // Lec 94: Shortest Path in DAG
    graph_dijkstra:'dVUR3Rm6biE', // Lec 95: Dijkstra's Algorithm
    graph_prims:   'rnYBi9N_vw4', // Lec 96: Prim's Algorithm (MST)
    graph_kruskal: 'KxLtIrCyXwE', // Lec 97: Kruskal's Algorithm & Union Find
    graph_bridges: 'CiDPT1xMKI0', // Lec 98: Bridges in a Graph
    graph_artic:   'fqkqx6OBRDE', // Lec 99: Articulation Points
    graph_scc:     'ndfjV_yHpgQ', // Lec 100: Kosaraju's Algorithm for SCC
    graph_bellman: 'ijpVpsmpJtQ', // Lec 101: Bellman Ford Algorithm
    dp:            'PGsgv6nXhLw', // Lec 102: Intro to DP | Memoization | Tabulation
    dp_climbing:   'S31W3kohFDk', // Lec 103: Min Cost Climbing Stairs
    dp_coins:      'A3FHNCAkhxE', // Lec 104: Minimum Number of Coins
    dp_nonadj:     'm9-H6AUBLgY', // Lec 105: Max Sum of Non-Adjacent Elements
    dp_robbery:    'Fe2GeXEzWM0', // Lec 106: House Robbery Problem
    dp_rod:        'MFAAZW2znv8', // Lec 107: Cut Rod into Segments
    dp_derange:    'NW-BLDQHFXk', // Lec 108: Count Derangements
    dp_fence:      '5eFh5CC-8KY', // Lec 109: Painting Fence Algorithm
    dp_knapsack:   'xdPv2SZJLVI', // Lec 110: 0/1 KnapSack Problem
    dp_combsum:    'Wct0mN2SCRQ', // Lec 111: Combination Sum IV
    dp_perfect_sq: 'aJTCcyPrPOA', // Lec 112: Perfect Squares Problem
    dp_tickets1:   'oZ_xAIGCXw4', // Lec 113: Min Cost for Tickets Part-1
    dp_tickets2:   'U5f__4we_Jc', // Lec 114: Min Cost for Tickets Part-2
    dp_sq_area:    'MMr19RE7KYY', // Lec 115: Largest Square area in Matrix
    dp_triangle:   'Eo4G_LPCgX8', // Lec 116: Min Score Triangulation of Polygon
    dp_sideways:   'dvTTtzamEEo', // Lec 117: Minimum Sideways Jump
    dp_dishes:     '_iGlRDLPLxM', // Lec 118: Reducing Dishes
    dp_lis:        'MYHajVcnXSA', // Lec 119: LIS + Russian Doll
    dp_cuboid:     'Ntzuz7XsdCI', // Lec 120: Max Height by Stacking Cuboid
    dp_pizza:      'QZ9edJ0JCPw', // Lec 121: Pizza with 3n Slices
    dp_dice:       'XY297u8qRDI', // Lec 122: Dice Rolls with Target Sum
    dp_partition:  'UGY7FMHt-M8', // Lec 123: Partition Equal Subset Sum
    dp_minswap:    'IeT9Qz_vqHo', // Lec 124: Min Swaps to make Subsequences Increasing
    dp_las:        'YaMcX7sem70', // Lec 125: Longest Arithmetic Subsequence
    dp_lasd:       'IOOFHFXenQU', // Lec 126: Longest AP with Difference d
    dp_catalan:    'ox7fOk3HjlA', // Lec 127: Unique BSTs || Catalan Number
    dp_guess:      'x--bMzT1Xhk', // Lec 128: Guess Number Higher or Lower
    dp_mincost_tree:'LDiD9fr28tc', // Lec 129: Min Cost Tree from Leaf Values
    dp_stock1:     'BSRTUtvJSIk', // Lec 130: Buy and Sell Stock Part 1
    dp_stock2:     'dlKGCNVel6A', // Lec 131: Buy and Sell Stock Part 2
    dp_stock3:     'NW7XRzg3smo', // Lec 132: Buy and Sell Stock Part 3
    dp_stock4:     'tuhjovVtDII', // Lec 133: Buy and Sell Stock Part 4
    dp_stock5:     'KFqhgQeQAXc', // Lec 134: Buy and Sell Stock Part 5
    dp_lcs:        'y1b8pObvndA', // Lec 135: Longest Common Subsequence
    dp_lps:        'U095bJJtW3w', // Lec 136: Longest Palindromic Subsequence
    dp_edit:       '8HEjwf28LyE', // Lec 137: Edit Distance
    dp_maxrect:    'IPT6emqnxg8', // Lec 138: Max Rectangle with all 1's
    dp_wildcard:   'OgovJ9CB0hI', // Lec 139: Wildcard Pattern Matching
    greedy:        'HZOUwKCKF5o'  // Lec 140: Greedy Algorithms in 1 Video
  };

  const babbarCppPlaylists = {
    default:     'PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA' // Main C++ DSA Playlist
  };

  const babbarJavaVideos = {
    overview:      'yJDv59w5dSc', // Course Overview
    basics:        'yJDv59w5dSc', // Flowcharts Java
    first_program: 'eIrMbAQSU34', // First Program Java
    conditionals:  '52989b6-n8U', // Conditionals & Loops Java
    patterns:      'tNm_NNSB3_w', // Patterns (generic)
    bitwise:       'f0UNm_w4g2U', // Bitwise Java
    switch_case:   'b-71-33H89I', // Switch Statements Java
    functions:     'vT0f317iypc', // Functions Java
    math:          '13W_wGClMlo', // Basic Maths
    stl:           'RRVYpIET_RU', // Collections Framework
    array:         'sEj993vN7gY', // Intro to Arrays Java
    array_easy:    'sEj993vN7gY',
    array_med:     'eQ5u5W4G_04',
    array_hard:    'eQ5u5W4G_04',
    hashing:       'KEs5UyBJ39g',
    recursion:     'B34KqZ4uN6Q',
    backtrack:     'nwjZ24S_ueM',
    ll:            'q8gipE-hy80',
    stack_q:       'gyPa_m8fW-w',
    tree:          'l_7V5uYI2G0',
    bst:           'fAfR_MstP00',
    heap:          'HqPJF2L5h9U',
    trie:          'dBGUmUQhjaM',
    graph:         'M3_pLsDdeuU',
    dp:            'tyB0ztf0DNY',
    greedy:        'n59vC9nJreU'
  };

  const babbarJavaPlaylists = {
    default:     'PLDze6lLwgS7jG30yL76H3_K7v3qO-2v-3' // Main Java DSA Playlist
  };

  // When a topic's DB youtubeLink supplies its own playlist, keep that playlist
  // so the embed context matches the resolved video (no cross-course mixing).
  let resolvedListId = null;

  const getVideo = () => {
    // If it is a Level 0 Foundations topic, resolve video by selected language dynamically
    const normalizedTitle = t.trim();
    const isLevel0 = normalizedTitle.includes('introduction to programming') ||
                     normalizedTitle.includes('variables and data types') ||
                     normalizedTitle.includes('conditionals & decision making') ||
                     normalizedTitle.includes('loops & iteration') ||
                     normalizedTitle.includes('functions & modular scope') ||
                     normalizedTitle.includes('logical pattern printing');

    if (isLevel0) {
      if (languageKey === 'cpp' && dsaCourse === 'striver') {
        if (normalizedTitle.includes('introduction') || normalizedTitle.includes('variables') || normalizedTitle.includes('start coding')) return 'EAR7De6Goz4';
        if (normalizedTitle.includes('conditionals') || normalizedTitle.includes('loops')) return 'EAR7De6Goz4';
        if (normalizedTitle.includes('functions')) return 'EAR7De6Goz4';
        if (normalizedTitle.includes('pattern')) return 'tNm_NNSB3_w';
        return 'EAR7De6Goz4';
      }
      const vids = {
        cpp: 'EAR7De6Goz4',       // Mike Dane C++
        java: 'A74TOX803D0',      // Mike Dane Java
        python: 'rfscVS0vtbw',    // FreeCodeCamp Python
        javascript: 'W6NZfCO5SIk' // Mosh JavaScript
      };
      return vids[lang] || vids.cpp;
    }

    if (languageKey === 'cpp' && dsaCourse === 'striver') {
      const videoMap = striverCppVideos;
      if (t.includes('overview') || t.includes('setup') || t.includes('announcement') || t.includes('introductory')) return videoMap.overview;
      if (t.includes('flowchart') || t.includes('programming & flowcharts')) return videoMap.basics;
      if (t.includes('first program') || t.includes('variables') || t.includes('data type')) return videoMap.first_program;
      if (t.includes('conditional') || t.includes('loop')) return videoMap.conditionals;
      if (t.includes('bitwise')) return videoMap.bitwise;
      if (t.includes('switch')) return videoMap.switch_case;
      if (t.includes('function') || t.includes('method')) return videoMap.functions;
      if (t.includes('basics') || t.includes('foundation') || t.includes('thinking') || t.includes('print')) return videoMap.basics;
      if (t.includes('pattern')) return videoMap.patterns;
      if (t.includes('math')) return videoMap.math;
      if (t.includes('stl') || t.includes('collection')) return videoMap.stl;
      if (t.includes('easy array') || (t.includes('array') && t.includes('easy'))) return videoMap.array_easy;
      if (t.includes('medium array') || (t.includes('array') && t.includes('medium'))) return videoMap.array_med;
      if (t.includes('hard array') || (t.includes('array') && t.includes('hard'))) return videoMap.array_hard;
      if (t.includes('array')) return videoMap.array;
      if (t.includes('hash')) return videoMap.hashing;
      if (t.includes('backtrack')) return videoMap.backtrack;
      if (t.includes('recursion') || t.includes('fibonacci') || t.includes('subsequence')) return videoMap.recursion;
      if (t.includes('linked list') || t.includes('introduction to ll') || t.includes('singly') || t.includes('doubly') || t.includes('circular')) return videoMap.ll;
      if (t.includes('stack') || t.includes('queue')) return videoMap.stack_q;
      if (t.includes('binary tree') || t.includes('tree traversal')) return videoMap.tree;
      if (t.includes('bst') || t.includes('binary search tree')) return videoMap.bst;
      if (t.includes('heap')) return videoMap.heap;
      if (t.includes('trie')) return videoMap.trie;
      if (t.includes('graph') || t.includes('bfs') || t.includes('dfs') || t.includes('cycle') || t.includes('topo') || t.includes('shortest')) return videoMap.graph;
      if (t.includes('dp') || t.includes('dynamic') || t.includes('knapsack') || t.includes('coin')) return videoMap.dp;
      if (t.includes('greedy')) return videoMap.greedy;
      return videoMap.basics;
    }

    if (languageKey === 'cpp' && dbYoutubeLink) {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = dbYoutubeLink.match(regExp);
      if (match && match[2].length === 11) {
        const listMatch = dbYoutubeLink.match(/[?&]list=([^#&?]+)/);
        resolvedListId = (listMatch && listMatch[1]) ? listMatch[1] : null;
        return match[2];
      }
    }
    const videoMap = (languageKey === 'java') ? babbarJavaVideos : babbarCppVideos;
    if (t.includes('overview') || t.includes('setup') || t.includes('announcement') || t.includes('introductory')) return videoMap.overview;
    if (t.includes('flowchart') || t.includes('programming & flowcharts')) return videoMap.basics;
    if (t.includes('first program') || t.includes('variables') || t.includes('data type')) return videoMap.first_program;
    if (t.includes('conditional') || t.includes('loop')) return videoMap.conditionals;
    if (t.includes('bitwise')) return videoMap.bitwise;
    if (t.includes('switch')) return videoMap.switch_case;
    if (t.includes('function') || t.includes('method')) return videoMap.functions;
    if (t.includes('basics') || t.includes('foundation') || t.includes('thinking') || t.includes('print')) return videoMap.basics;
    if (t.includes('pattern')) return videoMap.patterns;
    if (t.includes('math')) return videoMap.math;
    if (t.includes('stl') || t.includes('collection')) return videoMap.stl;
    // Sorting
    if (t.includes('selection sort')) return videoMap.sorting || videoMap.array;
    if (t.includes('bubble sort')) return videoMap.bubble_sort || videoMap.sorting || videoMap.array;
    if (t.includes('insertion sort')) return videoMap.insertion_sort || videoMap.sorting || videoMap.array;
    if (t.includes('merge sort') && (t.includes('linked') || t.includes('ll'))) return videoMap.ll_mergesort || videoMap.merge_sort || videoMap.recursion;
    if (t.includes('merge sort')) return videoMap.merge_sort || videoMap.recursion;
    if (t.includes('quick sort')) return videoMap.quick_sort || videoMap.recursion;
    if (t.includes('sort')) return videoMap.sorting || videoMap.array;
    // Binary Search
    if (t.includes('book allocation') || t.includes('aggressive cow')) return videoMap.bs_advanced || videoMap.binary_search || videoMap.array;
    if (t.includes('binary search')) return videoMap.binary_search || videoMap.array;
    // Strings
    if (t.includes('string') || t.includes('char array')) return videoMap.strings || videoMap.array;
    // 2D Arrays
    if (t.includes('2d array') || t.includes('2-d array') || t.includes('matrix')) return videoMap.array_2d || videoMap.array;
    // Arrays
    if (t.includes('easy array') || (t.includes('array') && t.includes('easy'))) return videoMap.array_easy;
    if (t.includes('medium array') || (t.includes('array') && t.includes('medium'))) return videoMap.array_med;
    if (t.includes('hard array') || (t.includes('array') && t.includes('hard'))) return videoMap.array_hard;
    if (t.includes('array')) return videoMap.array;
    // Pointers & Memory
    if (t.includes('pointer')) return videoMap.pointers1 || videoMap.basics;
    if (t.includes('dynamic memory') || t.includes('memory allocation')) return videoMap.dynamic_mem || videoMap.memory || videoMap.basics;
    if (t.includes('reference') || t.includes('static') || t.includes('memory')) return videoMap.memory || videoMap.basics;
    if (t.includes('macro') || t.includes('inline')) return videoMap.macros || videoMap.basics;
    // Hashing
    if (t.includes('hash')) return videoMap.hashing;
    // OOPs
    if (t.includes('oops') || t.includes('object oriented') || t.includes('oop') || t.includes('inheritance') || t.includes('polymorphism') || t.includes('encapsulation') || t.includes('abstraction')) return videoMap.oops1 || videoMap.basics;
    if (t.includes('4 pillars')) return videoMap.oops2 || videoMap.oops1 || videoMap.basics;
    // Backtracking
    if (t.includes('sudoku')) return videoMap.backtrack_sudoku || videoMap.backtrack;
    if (t.includes('n-queen') || t.includes('n queen')) return videoMap.backtrack_nq || videoMap.backtrack;
    if (t.includes('rat in') || t.includes('maze')) return videoMap.backtrack_rat || videoMap.backtrack;
    if (t.includes('backtrack')) return videoMap.backtrack;
    // Recursion
    if (t.includes('subset') || t.includes('subsequence')) return videoMap.subsets || videoMap.recursion;
    if (t.includes('permutation')) return videoMap.permutations || videoMap.recursion;
    if (t.includes('phone keypad') || t.includes('letter combination')) return videoMap.phone_keypad || videoMap.recursion;
    if (t.includes('recursion') || t.includes('fibonacci')) return videoMap.recursion;
    // Linked List
    if (t.includes('reverse') && (t.includes('linked') || t.includes('ll'))) return videoMap.ll_reverse || videoMap.ll;
    if (t.includes('loop') && (t.includes('linked') || t.includes('ll'))) return videoMap.ll_loop || videoMap.ll;
    if (t.includes('palindrome') && (t.includes('linked') || t.includes('ll'))) return videoMap.ll_palindrome || videoMap.ll;
    if (t.includes('clone') && (t.includes('linked') || t.includes('ll'))) return videoMap.ll_clone || videoMap.ll;
    if (t.includes('duplicate') && (t.includes('linked') || t.includes('ll'))) return videoMap.ll_duplicates || videoMap.ll;
    if (t.includes('linked list') || t.includes('introduction to ll') || t.includes('singly') || t.includes('doubly') || t.includes('circular')) return videoMap.ll;
    // Stack & Queue
    if (t.includes('histogram')) return videoMap.stack_hist || videoMap.stack_q;
    if (t.includes('celebrity')) return videoMap.stack_celeb || videoMap.stack_q;
    if (t.includes('queue')) return videoMap.queue || videoMap.stack_q;
    if (t.includes('stack')) return videoMap.stack_q;
    // Trees
    if (t.includes('morris') || t.includes('flatten')) return videoMap.tree_morris || videoMap.tree;
    if (t.includes('burn') && t.includes('tree')) return videoMap.tree_burn || videoMap.tree;
    if (t.includes('construct') && t.includes('tree')) return videoMap.tree_construct || videoMap.tree;
    if (t.includes('binary tree') || t.includes('tree traversal')) return videoMap.tree;
    // BST
    if (t.includes('merge') && t.includes('bst')) return videoMap.bst_merge || videoMap.bst;
    if (t.includes('largest bst')) return videoMap.bst_largest || videoMap.bst;
    if (t.includes('bst') || t.includes('binary search tree')) return videoMap.bst;
    // Heap
    if (t.includes('heap')) return videoMap.heap;
    // Trie
    if (t.includes('longest common prefix')) return videoMap.trie_lcp || videoMap.trie;
    if (t.includes('phone directory')) return videoMap.trie_phone || videoMap.trie;
    if (t.includes('trie')) return videoMap.trie;
    // Graph
    if (t.includes('dijkstra')) return videoMap.graph_dijkstra || videoMap.graph;
    if (t.includes('bellman')) return videoMap.graph_bellman || videoMap.graph;
    if (t.includes('prim')) return videoMap.graph_prims || videoMap.graph;
    if (t.includes('kruskal')) return videoMap.graph_kruskal || videoMap.graph;
    if (t.includes('kosaraju') || t.includes('strongly connected')) return videoMap.graph_scc || videoMap.graph;
    if (t.includes('bridge')) return videoMap.graph_bridges || videoMap.graph;
    if (t.includes('articulation')) return videoMap.graph_artic || videoMap.graph;
    if (t.includes('topo')) return videoMap.graph_topo_dfs || videoMap.graph;
    if (t.includes('shortest') && t.includes('dag')) return videoMap.graph_short_dag || videoMap.graph;
    if (t.includes('shortest')) return videoMap.graph_short_ud || videoMap.graph;
    if (t.includes('cycle') && t.includes('undirected')) return videoMap.graph_cycle_ud || videoMap.graph;
    if (t.includes('cycle') && t.includes('directed')) return videoMap.graph_cycle_d || videoMap.graph;
    if (t.includes('bfs')) return videoMap.graph_bfs || videoMap.graph;
    if (t.includes('dfs')) return videoMap.graph_dfs || videoMap.graph;
    if (t.includes('graph') || t.includes('cycle')) return videoMap.graph;
    // DP
    if (t.includes('knapsack')) return videoMap.dp_knapsack || videoMap.dp;
    if (t.includes('longest common subsequence') || t.includes('lcs')) return videoMap.dp_lcs || videoMap.dp;
    if (t.includes('longest palindromic subsequence')) return videoMap.dp_lps || videoMap.dp;
    if (t.includes('edit distance')) return videoMap.dp_edit || videoMap.dp;
    if (t.includes('wildcard') || t.includes('pattern matching')) return videoMap.dp_wildcard || videoMap.dp;
    if (t.includes('lis') || t.includes('longest increasing subsequence')) return videoMap.dp_lis || videoMap.dp;
    if (t.includes('buy') && t.includes('sell') && t.includes('stock')) return videoMap.dp_stock1 || videoMap.dp;
    if (t.includes('climbing') || t.includes('stair')) return videoMap.dp_climbing || videoMap.dp;
    if (t.includes('coin')) return videoMap.dp_coins || videoMap.dp;
    if (t.includes('house robb')) return videoMap.dp_robbery || videoMap.dp;
    if (t.includes('rod') && t.includes('cut')) return videoMap.dp_rod || videoMap.dp;
    if (t.includes('partition') && t.includes('subset')) return videoMap.dp_partition || videoMap.dp;
    if (t.includes('dp') || t.includes('dynamic') || t.includes('memoization') || t.includes('tabulation')) return videoMap.dp;
    if (t.includes('greedy')) return videoMap.greedy;
    return videoMap.basics;
  };

  const getPlaylist = () => {
    if (resolvedListId) {
      return resolvedListId;
    }
    if (languageKey === 'cpp' && dsaCourse === 'striver') {
      return 'PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz';
    }
    return (languageKey === 'java') ? babbarJavaPlaylists.default : babbarCppPlaylists.default;
  };

  // ─── MASTER CATALOG OF GRADUAL QUESTIONS ──────────────────────────────────────
  const catalog = {
    // 1. LEARN THE BASICS (Programming Foundations)
    basics: {
      beginner: {
        title: "Printing Basics",
        desc: "Write a function that returns the string 'Hello, World!'. This helps you verify your environment setup and basic syntax.",
        constraints: "None",
        functionName: "printHello",
        testCases: [{ input: "", expected: "Hello, World!" }],
        hints: ["Simply return the exact string 'Hello, World!' including the comma and exclamation mark.", "Do not print directly inside the function; return the value."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Is problem me aapko standard string 'Hello, World!' return karni hai. Return statement check karein aur spacing ka dhyan rakhein.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring printHello() {\n    // TODO: Return "Hello, World!"\n    \n}`,
          java: `public class Solution {\n    public static String printHello() {\n        // TODO: Return "Hello, World!"\n        return "";\n    }\n}`,
          python: `def printHello() -> str:\n    # TODO: Return "Hello, World!"\n    pass`,
          javascript: `function printHello() {\n    // TODO: Return "Hello, World!"\n    \n}`
        },
        sol: {
          cpp: `string printHello() { return "Hello, World!"; }`,
          java: `public static String printHello() { return "Hello, World!"; }`,
          python: `def printHello():\n    return "Hello, World!"`,
          javascript: `function printHello() { return "Hello, World!"; }`
        }
      },
      easy: {
        title: "Variables and Data Types",
        desc: "Given two integers a and b, return their product. This introduces variables and arithmetic operators.",
        constraints: "-10^4 <= a, b <= 10^4",
        functionName: "multiply",
        testCases: [
          { input: "5, 10", expected: "50" },
          { input: "-3, 4", expected: "-12" }
        ],
        hints: ["Declare a variable to store the result of a multiplied by b.", "Use the '*' operator."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Do inputs 'a' aur 'b' ko '*' operator se multiply karein aur result return karein.",
        bp: {
          cpp: `int multiply(int a, int b) {\n    // TODO: Write code here\n    \n}`,
          java: `public class Solution {\n    public static int multiply(int a, int b) {\n        // TODO: Write code here\n        return 0;\n    }\n}`,
          python: `def multiply(a: int, b: int) -> int:\n    # TODO: Write code here\n    pass`,
          javascript: `function multiply(a, b) {\n    // TODO: Write code here\n    \n}`
        },
        sol: {
          cpp: `int multiply(int a, int b) { return a * b; }`,
          java: `public static int multiply(int a, int b) { return a * b; }`,
          python: `def multiply(a, b):\n    return a * b`,
          javascript: `function multiply(a, b) { return a * b; }`
        }
      },
      medium: {
        title: "Input / Output and Operators",
        desc: "Convert Celsius to Fahrenheit. The formula is F = (C * 9/5) + 32. Return the temperature rounded to the nearest integer.",
        constraints: "-273 <= celsius <= 10^4",
        functionName: "convertTemp",
        testCases: [
          { input: "0", expected: "32" },
          { input: "37", expected: "99" }
        ],
        hints: ["Apply the formula: multiply celsius by 9, divide by 5, then add 32.", "Use Math.round() or standard integer casts to round off."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Formula apply karein: (celsius * 9/5) + 32 aur value ko nearest integer value pe round/cast karein.",
        bp: {
          cpp: `int convertTemp(int celsius) {\n    // TODO: Apply conversion formula\n    \n}`,
          java: `public class Solution {\n    public static int convertTemp(int celsius) {\n        // TODO: Apply conversion formula\n        return 0;\n    }\n}`,
          python: `def convertTemp(celsius: int) -> int:\n    # TODO: Apply conversion formula\n    pass`,
          javascript: `function convertTemp(celsius) {\n    // TODO: Apply conversion formula\n    \n}`
        },
        sol: {
          cpp: `int convertTemp(int celsius) { return (int)Math.round((celsius * 9.0 / 5.0) + 32); }`, // transpiler safe
          java: `public static int convertTemp(int celsius) { return (int)Math.round((celsius * 9.0 / 5.0) + 32); }`,
          python: `def convertTemp(celsius):\n    return int(round((celsius * 9 / 5) + 32))`,
          javascript: `function convertTemp(celsius) { return Math.round((celsius * 9 / 5) + 32); }`
        }
      },
      challenge: {
        title: "Decision Making (If-Else / Switch)",
        desc: "Write a function eligibleForVote(age) that returns 'Eligible' if age >= 18, and 'Not Eligible' otherwise.",
        constraints: "1 <= age <= 150",
        functionName: "eligibleForVote",
        testCases: [
          { input: "20", expected: "Eligible" },
          { input: "16", expected: "Not Eligible" }
        ],
        hints: ["Use an 'if' statement to check if the age is greater than or equal to 18.", "Return strings exactly: 'Eligible' or 'Not Eligible'."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Age condition check karein: age >= 18 hone par 'Eligible' else 'Not Eligible' return karein.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring eligibleForVote(int age) {\n    // TODO: Write conditional logic\n    \n}`,
          java: `public class Solution {\n    public static String eligibleForVote(int age) {\n        // TODO: Write conditional logic\n        return "";\n    }\n}`,
          python: `def eligibleForVote(age: int) -> str:\n    # TODO: Write conditional logic\n    pass`,
          javascript: `function eligibleForVote(age) {\n    // TODO: Write conditional logic\n    \n}`
        },
        sol: {
          cpp: `string eligibleForVote(int age) { return age >= 18 ? "Eligible" : "Not Eligible"; }`,
          java: `public static String eligibleForVote(int age) { return age >= 18 ? "Eligible" : "Not Eligible"; }`,
          python: `def eligibleForVote(age):\n    return "Eligible" if age >= 18 else "Not Eligible"`,
          javascript: `function eligibleForVote(age) { return age >= 18 ? "Eligible" : "Not Eligible"; }`
        }
      }
    },
    printing: {
      beginner: {
        title: "Printing Basics",
        desc: "Write a function that returns the string 'Hello, World!'. This helps you verify your environment setup and basic syntax.",
        constraints: "None",
        functionName: "printHello",
        testCases: [{ input: "", expected: "Hello, World!" }],
        hints: ["Simply return the exact string 'Hello, World!' including the comma and exclamation mark.", "Do not print directly inside the function; return the value."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Is problem me aapko standard string 'Hello, World!' return karni hai.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring printHello() {\n    // TODO: Return "Hello, World!"\n    \n}`,
          java: `public class Solution {\n    public static String printHello() {\n        // TODO: Return "Hello, World!"\n        return "";\n    }\n}`,
          python: `def printHello() -> str:\n    # TODO: Return "Hello, World!"\n    pass`,
          javascript: `function printHello() {\n    // TODO: Return "Hello, World!"\n    \n}`
        },
        sol: {
          cpp: `string printHello() { return "Hello, World!"; }`,
          java: `public static String printHello() { return "Hello, World!"; }`,
          python: `def printHello():\n    return "Hello, World!"`,
          javascript: `function printHello() { return "Hello, World!"; }`
        }
      },
      easy: {
        title: "Welcome User",
        desc: "Given a name string, return a welcome message like 'Hello, [name]!'. For example, if name is 'Alice', return 'Hello, Alice!'.",
        constraints: "1 <= name.length <= 100",
        functionName: "welcomeUser",
        testCases: [
          { input: '"Alice"', expected: "Hello, Alice!" },
          { input: '"Tarun"', expected: "Hello, Tarun!" }
        ],
        hints: ["Concatenate the prefix 'Hello, ' with the name and the suffix '!'.", "Return the combined string."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: String concatenation use karein: 'Hello, ' + name + '!' aur result return karein.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring welcomeUser(string name) {\n    // TODO: Return welcome message\n    \n}`,
          java: `public class Solution {\n    public static String welcomeUser(String name) {\n        // TODO: Return welcome message\n        return "";\n    }\n}`,
          python: `def welcomeUser(name: str) -> str:\n    # TODO: Return welcome message\n    pass`,
          javascript: `function welcomeUser(name) {\n    // TODO: Return welcome message\n    \n}`
        },
        sol: {
          cpp: `string welcomeUser(string name) { return "Hello, " + name + "!"; }`,
          java: `public static String welcomeUser(String name) { return "Hello, " + name + "!"; }`,
          python: `def welcomeUser(name):\n    return "Hello, " + name + "!"`,
          javascript: `function welcomeUser(name) { return "Hello, " + name + "!"; }`
        }
      },
      medium: {
        title: "Format Output",
        desc: "Given two integers a and b, return a string in the format 'a = [a], b = [b]'. E.g. for a=5, b=10, return 'a = 5, b = 10'.",
        constraints: "-10^4 <= a, b <= 10^4",
        functionName: "formatOutput",
        testCases: [
          { input: "5, 10", expected: "a = 5, b = 10" },
          { input: "-1, 2", expected: "a = -1, b = 2" }
        ],
        hints: ["Convert a and b to strings and merge them with label strings.", "Make sure spaces match exactly."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: String dynamic representation use karein aur variables a aur b ko format me merge karein.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring formatOutput(int a, int b) {\n    // TODO: Return formatted string\n    \n}`,
          java: `public class Solution {\n    public static String formatOutput(int a, int b) {\n        // TODO: Return formatted string\n        return "";\n    }\n}`,
          python: `def formatOutput(a: int, b: int) -> str:\n    # TODO: Return formatted string\n    pass`,
          javascript: `function formatOutput(a, b) {\n    // TODO: Return formatted string\n    \n}`
        },
        sol: {
          cpp: `string formatOutput(int a, int b) { return "a = " + to_string(a) + ", b = " + to_string(b); }`,
          java: `public static String formatOutput(int a, int b) { return "a = " + a + ", b = " + b; }`,
          python: `def formatOutput(a, b):\n    return f"a = {a}, b = {b}"`,
          javascript: `function formatOutput(a, b) { return "a = " + a + ", b = " + b; }`
        }
      },
      challenge: {
        title: "Round Value Output",
        desc: "Given a floating-point number double val, round it to the nearest integer and return as a formatted string: 'Result: [rounded_val]'. E.g. 5.67 returns 'Result: 6'.",
        constraints: "-10^4 <= val <= 10^4",
        functionName: "roundValue",
        testCases: [
          { input: "5.67", expected: "Result: 6" },
          { input: "3.21", expected: "Result: 3" }
        ],
        hints: ["Round the value first using round functions.", "Concatenate with prefix 'Result: '."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Math.round() se value ko round karein aur 'Result: ' string ke sath return karein.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring roundValue(double val) {\n    // TODO: Round and format\n    \n}`,
          java: `public class Solution {\n    public static String roundValue(double val) {\n        // TODO: Round and format\n        return "";\n    }\n}`,
          python: `def roundValue(val: float) -> str:\n    # TODO: Round and format\n    pass`,
          javascript: `function roundValue(val) {\n    // TODO: Round and format\n    \n}`
        },
        sol: {
          cpp: `string roundValue(double val) { return "Result: " + to_string((int)Math.round(val)); }`,
          java: `public static String roundValue(double val) { return "Result: " + (int)Math.round(val); }`,
          python: `def roundValue(val):\n    return f"Result: {int(round(val))}"`,
          javascript: `function roundValue(val) { return "Result: " + Math.round(val); }`
        }
      }
    },
    datatypes: {
      beginner: {
        title: "Multiply Two Numbers",
        desc: "Given two integers a and b, return their product. This introduces variables and arithmetic operators.",
        constraints: "-10^4 <= a, b <= 10^4",
        functionName: "multiply",
        testCases: [
          { input: "5, 10", expected: "50" },
          { input: "-3, 4", expected: "-12" }
        ],
        hints: ["Declare a variable to store the result of a multiplied by b.", "Use the '*' operator."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Do inputs 'a' aur 'b' ko '*' operator se multiply karein aur result return karein.",
        bp: {
          cpp: `int multiply(int a, int b) {\n    // TODO: Write code here\n    \n}`,
          java: `public class Solution {\n    public static int multiply(int a, int b) {\n        // TODO: Write code here\n        return 0;\n    }\n}`,
          python: `def multiply(a: int, b: int) -> int:\n    # TODO: Write code here\n    pass`,
          javascript: `function multiply(a, b) {\n    // TODO: Write code here\n    \n}`
        },
        sol: {
          cpp: `int multiply(int a, int b) { return a * b; }`,
          java: `public static int multiply(int a, int b) { return a * b; }`,
          python: `def multiply(a, b):\n    return a * b`,
          javascript: `function multiply(a, b) { return a * b; }`
        }
      },
      easy: {
        title: "Celsius to Fahrenheit",
        desc: "Convert Celsius to Fahrenheit. The formula is F = (C * 9/5) + 32. Return the temperature rounded to the nearest integer.",
        constraints: "-273 <= celsius <= 10^4",
        functionName: "convertTemp",
        testCases: [
          { input: "0", expected: "32" },
          { input: "37", expected: "99" }
        ],
        hints: ["Apply the formula: multiply celsius by 9, divide by 5, then add 32.", "Use Math.round() or standard integer casts to round off."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Formula apply karein: (celsius * 9/5) + 32 aur value ko nearest integer value pe round/cast karein.",
        bp: {
          cpp: `int convertTemp(int celsius) {\n    // TODO: Apply conversion formula\n    \n}`,
          java: `public class Solution {\n    public static int convertTemp(int celsius) {\n        // TODO: Apply conversion formula\n        return 0;\n    }\n}`,
          python: `def convertTemp(celsius: int) -> int:\n    # TODO: Apply conversion formula\n    pass`,
          javascript: `function convertTemp(celsius) {\n    // TODO: Apply conversion formula\n    \n}`
        },
        sol: {
          cpp: `int convertTemp(int celsius) { return (int)Math.round((celsius * 9.0 / 5.0) + 32); }`,
          java: `public static int convertTemp(int celsius) { return (int)Math.round((celsius * 9.0 / 5.0) + 32); }`,
          python: `def convertTemp(celsius):\n    return int(round((celsius * 9 / 5) + 32))`,
          javascript: `function convertTemp(celsius) { return Math.round((celsius * 9 / 5) + 32); }`
        }
      },
      medium: {
        title: "ASCII Value of Character",
        desc: "Given a character c, return its ASCII integer value. E.g. 'A' returns 65.",
        constraints: "Any valid character",
        functionName: "charToAscii",
        testCases: [
          { input: "'A'", expected: "65" },
          { input: "'a'", expected: "97" }
        ],
        hints: ["Cast the character to an integer directly in strongly-typed languages.", "Use charCodeAt(0) in Javascript/Python."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Character ko integer me cast karein ya charCodeAt(0) method/ord() function call karein.",
        bp: {
          cpp: `int charToAscii(char c) {\n    // TODO: Return ASCII code\n    \n}`,
          java: `public class Solution {\n    public static int charToAscii(char c) {\n        // TODO: Return ASCII code\n        return 0;\n    }\n}`,
          python: `def charToAscii(c: str) -> int:\n    # TODO: Return ASCII code\n    pass`,
          javascript: `function charToAscii(c) {\n    // TODO: Return ASCII code\n    \n}`
        },
        sol: {
          cpp: `int charToAscii(char c) { return (int)c; }`,
          java: `public static int charToAscii(char c) { return (int)c; }`,
          python: `def charToAscii(c):\n    return ord(c)`,
          javascript: `function charToAscii(c) { return c.charCodeAt(0); }`
        }
      },
      challenge: {
        title: "Size of Datatypes",
        desc: "Given a string indicating a datatype ('Integer', 'Float', 'Double', or 'Character'), return its size in bytes (C++ standard: Integer=4, Float=4, Double=8, Character=1).",
        constraints: "Type string matching one of the four types",
        functionName: "datatypeSize",
        testCases: [
          { input: '"Integer"', expected: "4" },
          { input: '"Double"', expected: "8" }
        ],
        hints: ["Use conditional statements (if-else or switch) to match the string name.", "Return standard sizes: Integer=4, Float=4, Double=8, Character=1."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: String input match karein if-else structure me, aur default standard memory sizes return karein.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nint datatypeSize(string type) {\n    // TODO: Return byte size\n    \n}`,
          java: `public class Solution {\n    public static int datatypeSize(String type) {\n        // TODO: Return byte size\n        return 0;\n    }\n}`,
          python: `def datatypeSize(type: str) -> int:\n    # TODO: Return byte size\n    pass`,
          javascript: `function datatypeSize(type) {\n    // TODO: Return byte size\n    \n}`
        },
        sol: {
          cpp: `int datatypeSize(string type) { if(type == "Integer" || type == "Float") return 4; if(type == "Double") return 8; return 1; }`,
          java: `public static int datatypeSize(String type) { if(type.equals("Integer") || type.equals("Float")) return 4; if(type.equals("Double")) return 8; return 1; }`,
          python: `def datatypeSize(type):\n    return 8 if type == "Double" else 4 if type in ("Integer", "Float") else 1`,
          javascript: `function datatypeSize(type) { if(type === "Integer" || type === "Float") return 4; if(type === "Double") return 8; return 1; }`
        }
      }
    },
    conditions: {
      beginner: {
        title: "Decision Making (If-Else / Switch)",
        desc: "Write a function eligibleForVote(age) that returns 'Eligible' if age >= 18, and 'Not Eligible' otherwise.",
        constraints: "1 <= age <= 150",
        functionName: "eligibleForVote",
        testCases: [
          { input: "20", expected: "Eligible" },
          { input: "16", expected: "Not Eligible" }
        ],
        hints: ["Use an 'if' statement to check if the age is greater than or equal to 18.", "Return strings exactly: 'Eligible' or 'Not Eligible'."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Age condition check karein: age >= 18 hone par 'Eligible' else 'Not Eligible' return karein.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring eligibleForVote(int age) {\n    // TODO: Write conditional logic\n    \n}`,
          java: `public class Solution {\n    public static String eligibleForVote(int age) {\n        // TODO: Write conditional logic\n        return "";\n    }\n}`,
          python: `def eligibleForVote(age: int) -> str:\n    # TODO: Write conditional logic\n    pass`,
          javascript: `function eligibleForVote(age) {\n    // TODO: Write conditional logic\n    \n}`
        },
        sol: {
          cpp: `string eligibleForVote(int age) { return age >= 18 ? "Eligible" : "Not Eligible"; }`,
          java: `public static String eligibleForVote(int age) { return age >= 18 ? "Eligible" : "Not Eligible"; }`,
          python: `def eligibleForVote(age):\n    return "Eligible" if age >= 18 else "Not Eligible"`,
          javascript: `function eligibleForVote(age) { return age >= 18 ? "Eligible" : "Not Eligible"; }`
        }
      },
      easy: {
        title: "Even or Odd Check",
        desc: "Given an integer n, return 'Even' if it is even, and 'Odd' if it is odd.",
        constraints: "-10^5 <= n <= 10^5",
        functionName: "checkEvenOdd",
        testCases: [
          { input: "4", expected: "Even" },
          { input: "7", expected: "Odd" }
        ],
        hints: ["Use the remainder operator '%'. A number is even if n % 2 == 0."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Modulo operator % 2 check karein, agar zero hai to 'Even' else 'Odd'.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring checkEvenOdd(int n) {\n    // TODO: Even or odd\n    \n}`,
          java: `public class Solution {\n    public static String checkEvenOdd(int n) {\n        // TODO: Even or odd\n        return "";\n    }\n}`,
          python: `def checkEvenOdd(n: int) -> str:\n    # TODO: Even or odd\n    pass`,
          javascript: `function checkEvenOdd(n) {\n    // TODO: Even or odd\n    \n}`
        },
        sol: {
          cpp: `string checkEvenOdd(int n) { return n % 2 == 0 ? "Even" : "Odd"; }`,
          java: `public static String checkEvenOdd(int n) { return n % 2 == 0 ? "Even" : "Odd"; }`,
          python: `def checkEvenOdd(n):\n    return "Even" if n % 2 == 0 else "Odd"`,
          javascript: `function checkEvenOdd(n) { return n % 2 === 0 ? "Even" : "Odd"; }`
        }
      },
      medium: {
        title: "Max of Three Integers",
        desc: "Given three integers a, b, and c, return the maximum value.",
        constraints: "-10^5 <= a,b,c <= 10^5",
        functionName: "maxOfThree",
        testCases: [
          { input: "5, 12, 9", expected: "12" },
          { input: "-10, -5, -20", expected: "-5" }
        ],
        hints: ["Use compound relational operators like '&&' or nesting 'if' checks."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Conditions check karein: if a >= b and a >= c return a, else if b >= c return b, else return c.",
        bp: {
          cpp: `int maxOfThree(int a, int b, int c) {\n    // TODO: Find max\n    \n}`,
          java: `public class Solution {\n    public static int maxOfThree(int a, int b, int c) {\n        // TODO: Find max\n        return 0;\n    }\n}`,
          python: `def maxOfThree(a: int, b: int, c: int) -> int:\n    # TODO: Find max\n    pass`,
          javascript: `function maxOfThree(a, b, c) {\n    // TODO: Find max\n    \n}`
        },
        sol: {
          cpp: `int maxOfThree(int a, int b, int c) { return max(a, max(b, c)); }`,
          java: `public static int maxOfThree(int a, int b, int c) { return Math.max(a, Math.max(b, c)); }`,
          python: `def maxOfThree(a, b, c):\n    return max(a, b, c)`,
          javascript: `function maxOfThree(a, b, c) { return Math.max(a, b, c); }`
        }
      },
      challenge: {
        title: "Leap Year Checker",
        desc: "Given a year, return 'Leap' if it is a leap year, and 'Not Leap' otherwise. (Divisible by 400, or divisible by 4 but not by 100).",
        constraints: "1 <= year <= 9999",
        functionName: "checkLeapYear",
        testCases: [
          { input: "2000", expected: "Leap" },
          { input: "1900", expected: "Not Leap" }
        ],
        hints: ["Check divisible by 400 first: year % 400 == 0.", "Otherwise check if divisible by 4 AND NOT divisible by 100."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Condition apply karein: (year % 400 === 0) || (year % 4 === 0 && year % 100 !== 0) ? 'Leap' : 'Not Leap'.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring checkLeapYear(int year) {\n    // TODO: Leap check\n    \n}`,
          java: `public class Solution {\n    public static String checkLeapYear(int year) {\n        // TODO: Leap check\n        return "";\n    }\n}`,
          python: `def checkLeapYear(year: int) -> str:\n    # TODO: Leap check\n    pass`,
          javascript: `function checkLeapYear(year) {\n    // TODO: Leap check\n    \n}`
        },
        sol: {
          cpp: `string checkLeapYear(int year) { return (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)) ? "Leap" : "Not Leap"; }`,
          java: `public static String checkLeapYear(int year) { return (year % 400 == 0 || (year % 4 == 0 && year % 100 != 0)) ? "Leap" : "Not Leap"; }`,
          python: `def checkLeapYear(year):\n    return "Leap" if (year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)) else "Not Leap"`,
          javascript: `function checkLeapYear(year) { return (year % 400 === 0 || (year % 4 === 0 && year % 100 !== 0)) ? "Leap" : "Not Leap"; }`
        }
      }
    },
    loops: {
      beginner: {
        title: "Sum from 1 to N",
        desc: "Given an integer n, calculate the sum of all integers from 1 to n.",
        constraints: "1 <= n <= 10^4",
        functionName: "sumToN",
        testCases: [
          { input: "5", expected: "15" },
          { input: "100", expected: "5050" }
        ],
        hints: ["Initialize a sum accumulator to 0.", "Use a 'for' loop to iterate from 1 to n and add each value to the sum."],
        time: "O(N)", space: "O(1)",
        approach: "Hinglish: Ek loop chalaein 1 se n tak aur ek running total sum store karein.",
        bp: {
          cpp: `int sumToN(int n) {\n    // TODO: Loop sum\n    \n}`,
          java: `public class Solution {\n    public static int sumToN(int n) {\n        // TODO: Loop sum\n        return 0;\n    }\n}`,
          python: `def sumToN(n: int) -> int:\n    # TODO: Loop sum\n    pass`,
          javascript: `function sumToN(n) {\n    // TODO: Loop sum\n    \n}`
        },
        sol: {
          cpp: `int sumToN(int n) { int s = 0; for(int i=1; i<=n; i++) s += i; return s; }`,
          java: `public static int sumToN(int n) { int s = 0; for(int i=1; i<=n; i++) s += i; return s; }`,
          python: `def sumToN(n):\n    return sum(range(1, n+1))`,
          javascript: `function sumToN(n) { let s = 0; for(let i=1; i<=n; i++) s += i; return s; }`
        }
      },
      easy: {
        title: "N-th Fibonacci Number",
        desc: "Given an integer n, return the n-th Fibonacci number. E.g. fib(0)=0, fib(1)=1, fib(2)=1, fib(3)=2, fib(4)=3, etc.",
        constraints: "0 <= n <= 30",
        functionName: "fibLoop",
        testCases: [
          { input: "4", expected: "3" },
          { input: "6", expected: "8" }
        ],
        hints: ["Initialize two variables for the first two Fibonacci values.", "Use a loop to compute the next term up to n."],
        time: "O(N)", space: "O(1)",
        approach: "Hinglish: Iterative approach (a = 0, b = 1) check karein. Loop chala kar numbers shift karein.",
        bp: {
          cpp: `int fibLoop(int n) {\n    // TODO: Loop Fibonacci\n    \n}`,
          java: `public class Solution {\n    public static int fibLoop(int n) {\n        // TODO: Loop Fibonacci\n        return 0;\n    }\n}`,
          python: `def fibLoop(n: int) -> int:\n    # TODO: Loop Fibonacci\n    pass`,
          javascript: `function fibLoop(n) {\n    // TODO: Loop Fibonacci\n    \n}`
        },
        sol: {
          cpp: `int fibLoop(int n) { if(n <= 1) return n; int a=0, b=1; for(int i=2; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          java: `public static int fibLoop(int n) { if(n <= 1) return n; int a=0, b=1; for(int i=2; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          python: `def fibLoop(n):\n    if n<=1: return n\n    a, b = 0, 1\n    for _ in range(2, n+1): a, b = b, a+b\n    return b`,
          javascript: `function fibLoop(n) { if(n <= 1) return n; let a=0, b=1; for(let i=2; i<=n; i++) { let c=a+b; a=b; b=c; } return b; }`
        }
      },
      medium: {
        title: "Print Multiples of Three",
        desc: "Given n, return a string containing all positive multiples of 3 up to n, separated by commas. E.g. for n=10, return '3,6,9'.",
        constraints: "1 <= n <= 100",
        functionName: "multiplesOfThree",
        testCases: [
          { input: "10", expected: "3,6,9" },
          { input: "15", expected: "3,6,9,12,15" }
        ],
        hints: ["Loop with steps of 3: i = 3, i += 3.", "Join the values with commas. Make sure there is no trailing comma at the end."],
        time: "O(N)", space: "O(N)",
        approach: "Hinglish: Multiples of 3 loop karein (3, 6, 9) aur unhe comma concat string me bind karein.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring multiplesOfThree(int n) {\n    // TODO: Multiples of 3\n    \n}`,
          java: `public class Solution {\n    public static String multiplesOfThree(int n) {\n        // TODO: Multiples of 3\n        return "";\n    }\n}`,
          python: `def multiplesOfThree(n: int) -> str:\n    # TODO: Multiples of 3\n    pass`,
          javascript: `function multiplesOfThree(n) {\n    // TODO: Multiples of 3\n    \n}`
        },
        sol: {
          cpp: `string multiplesOfThree(int n) { string s = ""; for(int i=3; i<=n; i+=3) { if(s!="") s+=","; s+=to_string(i); } return s; }`,
          java: `public static String multiplesOfThree(int n) { StringBuilder sb = new StringBuilder(); for(int i=3; i<=n; i+=3) { if(sb.length() > 0) sb.append(","); sb.append(i); } return sb.toString(); }`,
          python: `def multiplesOfThree(n):\n    return ",".join(str(i) for i in range(3, n+1, 3))`,
          javascript: `function multiplesOfThree(n) { let res = []; for(let i=3; i<=n; i+=3) res.push(i); return res.join(","); }`
        }
      },
      challenge: {
        title: "Check Prime Number",
        desc: "Given an integer n, return 'Prime' if n is a prime number, and 'Not Prime' otherwise.",
        constraints: "1 <= n <= 10^5",
        functionName: "checkPrime",
        testCases: [
          { input: "7", expected: "Prime" },
          { input: "12", expected: "Not Prime" }
        ],
        hints: ["Numbers <= 1 are not prime.", "Check divisibility from 2 to sqrt(n). If divisible, return 'Not Prime'."],
        time: "O(sqrt(N))", space: "O(1)",
        approach: "Hinglish: Prime checking limit loop `i * i <= n` tak chalaein. Agar divisible ho to directly return. Special case: <=1 invalid.",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nstring checkPrime(int n) {\n    // TODO: Prime logic\n    \n}`,
          java: `public class Solution {\n    public static String checkPrime(int n) {\n        // TODO: Prime logic\n        return "";\n    }\n}`,
          python: `def checkPrime(n: int) -> str:\n    # TODO: Prime logic\n    pass`,
          javascript: `function checkPrime(n) {\n    // TODO: Prime logic\n    \n}`
        },
        sol: {
          cpp: `string checkPrime(int n) { if(n<=1) return "Not Prime"; for(int i=2; i*i<=n; i++) { if(n%i==0) return "Not Prime"; } return "Prime"; }`,
          java: `public static String checkPrime(int n) { if(n<=1) return "Not Prime"; for(int i=2; i*i<=n; i++) { if(n%i==0) return "Not Prime"; } return "Prime"; }`,
          python: `def checkPrime(n):\n    if n<=1: return "Not Prime"\n    for i in range(2, int(n**0.5)+1):\n        if n%i==0: return "Not Prime"\n    return "Prime"`,
          javascript: `function checkPrime(n) { if(n<=1) return "Not Prime"; for(let i=2; i*i<=n; i++) { if(n%i===0) return "Not Prime"; } return "Prime"; }`
        }
      }
    },
    functions: {
      beginner: {
        title: "Simple Addition Function",
        desc: "Implement a function that adds two numbers. The starter structure defines the parameters. Return their sum.",
        constraints: "-10^4 <= a, b <= 10^4",
        functionName: "addNumbers",
        testCases: [
          { input: "3, 5", expected: "8" },
          { input: "-10, 40", expected: "30" }
        ],
        hints: ["Simply use the '+' operator on a and b.", "Return the result."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Simple function declaration check karein aur argument input values sum return karein.",
        bp: {
          cpp: `int addNumbers(int a, int b) {\n    // TODO: Return sum\n    \n}`,
          java: `public class Solution {\n    public static int addNumbers(int a, int b) {\n        // TODO: Return sum\n        return 0;\n    }\n}`,
          python: `def addNumbers(a: int, b: int) -> int:\n    # TODO: Return sum\n    pass`,
          javascript: `function addNumbers(a, b) {\n    // TODO: Return sum\n    \n}`
        },
        sol: {
          cpp: `int addNumbers(int a, int b) { return a + b; }`,
          java: `public static int addNumbers(int a, int b) { return a + b; }`,
          python: `def addNumbers(a, b):\n    return a + b`,
          javascript: `function addNumbers(a, b) { return a + b; }`
        }
      },
      easy: {
        title: "Calculate Area of Rectangle",
        desc: "Implement a function rectangleArea(l, w) that returns the area of a rectangle. If length or width is <= 0, return -1.",
        constraints: "-100 <= l, w <= 10^4",
        functionName: "rectangleArea",
        testCases: [
          { input: "5, 10", expected: "50" },
          { input: "-2, 5", expected: "-1" }
        ],
        hints: ["Check if length <= 0 or width <= 0 first. If so, return -1.", "Otherwise, return l * w."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Conditions check parameters: if length <= 0 or width <= 0 return -1, otherwise length * width return karein.",
        bp: {
          cpp: `int rectangleArea(int l, int w) {\n    // TODO: Return area\n    \n}`,
          java: `public class Solution {\n    public static int rectangleArea(int l, int w) {\n        // TODO: Return area\n        return 0;\n    }\n}`,
          python: `def rectangleArea(l: int, w: int) -> int:\n    # TODO: Return area\n    pass`,
          javascript: `function rectangleArea(l, w) {\n    // TODO: Return area\n    \n}`
        },
        sol: {
          cpp: `int rectangleArea(int l, int w) { if(l<=0 || w<=0) return -1; return l * w; }`,
          java: `public static int rectangleArea(int l, int w) { if(l<=0 || w<=0) return -1; return l * w; }`,
          python: `def rectangleArea(l, w):\n    if l<=0 or w<=0: return -1\n    return l * w`,
          javascript: `function rectangleArea(l, w) { if(l<=0 || w<=0) return -1; return l * w; }`
        }
      },
      medium: {
        title: "Convert Hours to Minutes",
        desc: "Implement a function hoursToMinutes(hours) that converts hours to minutes.",
        constraints: "0 <= hours <= 1000",
        functionName: "hoursToMinutes",
        testCases: [
          { input: "2", expected: "120" },
          { input: "0.5", expected: "30" }
        ],
        hints: ["Multiply hours by 60.", "Return the result."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Input hours ko 60 float decimal se multiply karein aur minutes return check logic build karein.",
        bp: {
          cpp: `double hoursToMinutes(double hours) {\n    // TODO: Convert hours\n    \n}`,
          java: `public class Solution {\n    public static double hoursToMinutes(double hours) {\n        // TODO: Convert hours\n        return 0.0;\n    }\n}`,
          python: `def hoursToMinutes(hours: float) -> float:\n    # TODO: Convert hours\n    pass`,
          javascript: `function hoursToMinutes(hours) {\n    // TODO: Convert hours\n    \n}`
        },
        sol: {
          cpp: `double hoursToMinutes(double hours) { return hours * 60.0; }`,
          java: `public static double hoursToMinutes(double hours) { return hours * 60.0; }`,
          python: `def hoursToMinutes(hours):\n    return hours * 60.0`,
          javascript: `function hoursToMinutes(hours) { return hours * 60.0; }`
        }
      },
      challenge: {
        title: "Exponent Power Calculator",
        desc: "Implement a function power(base, exp) that calculates base raised to the power exp (base^exp). E.g. power(2,3) = 8.",
        constraints: "1 <= base <= 20, 0 <= exp <= 10",
        functionName: "powerCalc",
        testCases: [
          { input: "2, 3", expected: "8" },
          { input: "5, 0", expected: "1" }
        ],
        hints: ["Loop from 1 to exp and multiply base iteratively, or use language exponent functions.", "E.g. Math.pow in Java/JS, pow in C++, ** in Python."],
        time: "O(log(exp))", space: "O(1)",
        approach: "Hinglish: Math power operations return check: base ** exp in python or Math.pow(base, exp) in JS.",
        bp: {
          cpp: `int powerCalc(int base, int exp) {\n    // TODO: Power\n    \n}`,
          java: `public class Solution {\n    public static int powerCalc(int base, int exp) {\n        // TODO: Power\n        return 0;\n    }\n}`,
          python: `def powerCalc(base: int, exp: int) -> int:\n    # TODO: Power\n    pass`,
          javascript: `function powerCalc(base, exp) {\n    // TODO: Power\n    \n}`
        },
        sol: {
          cpp: `#include <cmath>\nint powerCalc(int base, int exp) { return (int)pow(base, exp); }`,
          java: `public static int powerCalc(int base, int exp) { return (int)Math.pow(base, exp); }`,
          python: `def powerCalc(base, exp):\n    return base ** exp`,
          javascript: `function powerCalc(base, exp) { return Math.pow(base, exp); }`
        }
      }
    },
    // 2. BUILD-UP LOGICAL THINKING (Patterns)
    patterns: {
      beginner: {
        title: "Star Sequence",
        desc: "Print n stars on one line.",
        constraints: "1 <= n <= 50",
        functionName: "starSequence",
        testCases: [
          { input: "3", expected: "***" },
          { input: "5", expected: "*****" }
        ],
        hints: ["Use a loop to print one star at a time."],
        time: "O(N)", space: "O(1)",
        approach: "Use a loop to print one star at a time.",
        bp: {
          cpp: "#include <iostream>\nusing namespace std;\n\nvoid starSequence(int n) {\n    // Print the pattern here.\n}",
          java: "public class Solution {\n    public static void starSequence(int n) {\n        // Print the pattern here.\n    }\n}",
          python: "def starSequence(n: int) -> None:\n    # Print the pattern here.\n    pass",
          javascript: "function starSequence(n) {\n    // Print the pattern here.\n}"
        },
        sol: {
          cpp: "#include <iostream>\nusing namespace std;\n\nvoid starSequence(int n) {\n    for (int col = 1; col <= n; col++) {\n        cout << \"*\";\n    }\n    cout << '\\n';\n}",
          java: "public static void starSequence(int n) {\n    for (int col = 1; col <= n; col++) {\n        System.out.print(\"*\");\n    }\n    System.out.println();\n}",
          python: "def starSequence(n: int) -> None:\n    for col in range(1, n + 1):\n        print(\"*\", end=\"\")\n    print()",
          javascript: "function starSequence(n) {\n    for (let col = 1; col <= n; col++) {\n        process.stdout.write(\"*\");\n    }\n    console.log();\n}"
        }
      },
      easy: {
        title: "Square Star Pattern",
        desc: "Print n rows with n stars in each row.",
        constraints: "1 <= n <= 10",
        functionName: "squarePattern",
        testCases: [
          { input: "2", expected: "**\n**" },
          { input: "3", expected: "***\n***\n***" }
        ],
        hints: ["Start a new line after every n stars."],
        time: "O(N^2)", space: "O(1)",
        approach: "Start a new line after every n stars.",
        bp: {
          cpp: "#include <iostream>\nusing namespace std;\n\nvoid squarePattern(int n) {\n    // Print the pattern here.\n}",
          java: "public class Solution {\n    public static void squarePattern(int n) {\n        // Print the pattern here.\n    }\n}",
          python: "def squarePattern(n: int) -> None:\n    # Print the pattern here.\n    pass",
          javascript: "function squarePattern(n) {\n    // Print the pattern here.\n}"
        },
        sol: {
          cpp: "#include <iostream>\nusing namespace std;\n\nvoid squarePattern(int n) {\n    for (int row = 1; row <= n; row++) {\n        for (int col = 1; col <= n; col++) {\n            cout << \"*\";\n        }\n        cout << '\\n';\n    }\n}",
          java: "public static void squarePattern(int n) {\n    for (int row = 1; row <= n; row++) {\n        for (int col = 1; col <= n; col++) {\n            System.out.print(\"*\");\n        }\n        System.out.println();\n    }\n}",
          python: "def squarePattern(n: int) -> None:\n    for row in range(1, n + 1):\n        for col in range(1, n + 1):\n            print(\"*\", end=\"\")\n        print()",
          javascript: "function squarePattern(n) {\n    for (let row = 1; row <= n; row++) {\n        for (let col = 1; col <= n; col++) {\n            process.stdout.write(\"*\");\n        }\n        console.log();\n    }\n}"
        }
      },
      medium: {
        title: "Right Triangle Pattern",
        desc: "Print n rows of stars, starting with one star and adding one per row.",
        constraints: "1 <= n <= 15",
        functionName: "rightTriangle",
        testCases: [
          { input: "2", expected: "*\n**" },
          { input: "3", expected: "*\n**\n***" }
        ],
        hints: ["Use the row number as the inner loop limit."],
        time: "O(N^2)", space: "O(1)",
        approach: "Use the row number as the inner loop limit.",
        bp: {
          cpp: "#include <iostream>\nusing namespace std;\n\nvoid rightTriangle(int n) {\n    // Print the pattern here.\n}",
          java: "public class Solution {\n    public static void rightTriangle(int n) {\n        // Print the pattern here.\n    }\n}",
          python: "def rightTriangle(n: int) -> None:\n    # Print the pattern here.\n    pass",
          javascript: "function rightTriangle(n) {\n    // Print the pattern here.\n}"
        },
        sol: {
          cpp: "#include <iostream>\nusing namespace std;\n\nvoid rightTriangle(int n) {\n    for (int row = 1; row <= n; row++) {\n        for (int col = 1; col <= row; col++) {\n            cout << \"*\";\n        }\n        cout << '\\n';\n    }\n}",
          java: "public static void rightTriangle(int n) {\n    for (int row = 1; row <= n; row++) {\n        for (int col = 1; col <= row; col++) {\n            System.out.print(\"*\");\n        }\n        System.out.println();\n    }\n}",
          python: "def rightTriangle(n: int) -> None:\n    for row in range(1, n + 1):\n        for col in range(1, row + 1):\n            print(\"*\", end=\"\")\n        print()",
          javascript: "function rightTriangle(n) {\n    for (let row = 1; row <= n; row++) {\n        for (let col = 1; col <= row; col++) {\n            process.stdout.write(\"*\");\n        }\n        console.log();\n    }\n}"
        }
      },
      challenge: {
        title: "Number Pyramid",
        desc: "Print n rows of digits. In each row, print the numbers from 1 through the row number.",
        constraints: "1 <= n <= 9",
        functionName: "numberPyramid",
        testCases: [
          { input: "2", expected: "1\n12" },
          { input: "3", expected: "1\n12\n123" }
        ],
        hints: ["Print the column number on each inner loop iteration."],
        time: "O(N^2)", space: "O(1)",
        approach: "Print the column number on each inner loop iteration.",
        bp: {
          cpp: "#include <iostream>\nusing namespace std;\n\nvoid numberPyramid(int n) {\n    // Print the pattern here.\n}",
          java: "public class Solution {\n    public static void numberPyramid(int n) {\n        // Print the pattern here.\n    }\n}",
          python: "def numberPyramid(n: int) -> None:\n    # Print the pattern here.\n    pass",
          javascript: "function numberPyramid(n) {\n    // Print the pattern here.\n}"
        },
        sol: {
          cpp: "#include <iostream>\nusing namespace std;\n\nvoid numberPyramid(int n) {\n    for (int row = 1; row <= n; row++) {\n        for (int col = 1; col <= row; col++) {\n            cout << col;\n        }\n        cout << '\\n';\n    }\n}",
          java: "public static void numberPyramid(int n) {\n    for (int row = 1; row <= n; row++) {\n        for (int col = 1; col <= row; col++) {\n            System.out.print(col);\n        }\n        System.out.println();\n    }\n}",
          python: "def numberPyramid(n: int) -> None:\n    for row in range(1, n + 1):\n        for col in range(1, row + 1):\n            print(col, end=\"\")\n        print()",
          javascript: "function numberPyramid(n) {\n    for (let row = 1; row <= n; row++) {\n        for (let col = 1; col <= row; col++) {\n            process.stdout.write(String(col));\n        }\n        console.log();\n    }\n}"
        }
      }
    },

    // 3. BASIC MATH FOR DSA
    math: {
      beginner: {
        title: "Count Digits",
        desc: "Given an integer n, return the number of digits in it. Note: handle negative numbers properly by ignoring the negative sign.",
        constraints: "-2^31 <= n <= 2^31 - 1",
        functionName: "countDigits",
        testCases: [
          { input: "12345", expected: "5" },
          { input: "-987", expected: "3" },
          { input: "0", expected: "1" }
        ],
        hints: ["Take the absolute value first.", "Repeatedly divide by 10 until the number becomes 0, counting the steps."],
        time: "O(log10(N))", space: "O(1)",
        approach: "Hinglish: Absolute value nikalne ke baad recursive divide 10 se count increase karte rahein.",
        bp: {
          cpp: `int countDigits(int n) {\n    // TODO: Count digits\n    \n}`,
          java: `public class Solution {\n    public static int countDigits(int n) {\n        // TODO: Count digits\n        return 0;\n    }\n}`,
          python: `def countDigits(n: int) -> int:\n    # TODO: Count digits\n    pass`,
          javascript: `function countDigits(n) {\n    // TODO: Count digits\n    \n}`
        },
        sol: {
          cpp: `int countDigits(int n) { if(n==0) return 1; int c=0; long long temp=abs((long long)n); while(temp>0){ c++; temp/=10; } return c; }`,
          java: `public static int countDigits(int n) { if(n==0) return 1; int c=0; long temp=Math.abs((long)n); while(temp>0){ c++; temp/=10; } return c; }`,
          python: `def countDigits(n):\n    return len(str(abs(n)))`,
          javascript: `function countDigits(n) { return String(Math.abs(n)).length; }`
        }
      },
      easy: {
        title: "Reverse a Number",
        desc: "Reverse the digits of a 32-bit signed integer n. If reversing n causes overflow, return 0.",
        constraints: "-2^31 <= n <= 2^31 - 1",
        functionName: "reverseNumber",
        testCases: [
          { input: "123", expected: "321" },
          { input: "-456", expected: "-654" }
        ],
        hints: ["Extract digits from the right using modulo 10.", "Reconstruct reversed number by multiplying previous reversed result by 10 and adding new digit."],
        time: "O(log10(N))", space: "O(1)",
        approach: "Hinglish: Number ko step-by-step 10 se mod karke last digit extract karein aur outcome * 10 me add karein.",
        bp: {
          cpp: `int reverseNumber(int n) {\n    // TODO: Reverse number\n    \n}`,
          java: `public class Solution {\n    public static int reverseNumber(int n) {\n        // TODO: Reverse number\n        return 0;\n    }\n}`,
          python: `def reverseNumber(n: int) -> int:\n    # TODO: Reverse number\n    pass`,
          javascript: `function reverseNumber(n) {\n    // TODO: Reverse number\n    \n}`
        },
        sol: {
          cpp: `int reverseNumber(int n) { long long rev=0; long long temp = abs((long long)n); while(temp>0){ rev = rev*10 + temp%10; temp/=10; } if(rev > INT_MAX) return 0; return n<0 ? -rev : rev; }`,
          java: `public static int reverseNumber(int n) { long rev=0; long temp = Math.abs((long)n); while(temp>0){ rev = rev*10 + temp%10; temp/=10; } if(rev > Integer.MAX_VALUE) return 0; return n<0 ? (int)-rev : (int)rev; }`,
          python: `def reverseNumber(n):\n    s = str(abs(n))[::-1]\n    rev = int(s)\n    if rev > 2**31 - 1:\n        return 0\n    return -rev if n < 0 else rev`,
          javascript: `function reverseNumber(n) { const limit = 2**31 - 1; let rev = parseInt(String(Math.abs(n)).split("").reverse().join("")); if (rev > limit) return 0; return n < 0 ? -rev : rev; }`
        }
      },
      medium: {
        title: "Check Prime",
        desc: "Return true if integer n is a prime number, false otherwise. (n <= 1 is not prime).",
        constraints: "1 <= n <= 10^9",
        functionName: "isPrime",
        testCases: [
          { input: "7", expected: "true" },
          { input: "12", expected: "false" }
        ],
        hints: ["Check divisibility from 2 up to the square root of n.", "If divisible by any number, return false."],
        time: "O(sqrt(N))", space: "O(1)",
        approach: "Hinglish: Loop ko 2 se start karke sqrt(n) tak check karein. Agar koi divisor mile to false return karein.",
        bp: {
          cpp: `bool isPrime(int n) {\n    // TODO: Prime check\n    \n}`,
          java: `public class Solution {\n    public static boolean isPrime(int n) {\n        // TODO: Prime check\n        return false;\n    }\n}`,
          python: `def isPrime(n: int) -> bool:\n    # TODO: Prime check\n    pass`,
          javascript: `function isPrime(n) {\n    // TODO: Prime check\n    \n}`
        },
        sol: {
          cpp: `bool isPrime(int n) { if(n<=1) return false; for(int i=2; i*i<=n; i++) if(n%i==0) return false; return true; }`,
          java: `public static boolean isPrime(int n) { if(n<=1) return false; for(int i=2; i*i<=n; i++) if(n%i==0) return false; return true; }`,
          python: `def isPrime(n):\n    if n<=1: return False\n    for i in range(2, int(n**0.5)+1):\n        if n%i==0: return False\n    return True`,
          javascript: `function isPrime(n) { if(n<=1) return false; for(let i=2; i*i<=n; i++) if(n%i===0) return false; return true; }`
        }
      },
      challenge: {
        title: "Armstrong Number Check",
        desc: "An Armstrong number is a number that is the sum of its own digits each raised to the power of the number of digits. Return true if n is Armstrong, false otherwise.",
        constraints: "1 <= n <= 10^7",
        functionName: "isArmstrong",
        testCases: [
          { input: "153", expected: "true" },
          { input: "123", expected: "false" }
        ],
        hints: ["Count number of digits (say k).", "Sum each digit raised to power of k, then compare total with n."],
        time: "O(log10(N))", space: "O(1)",
        approach: "Hinglish: Digits count (k) nikalne ke baad, har single digit ki power k ka sum check karein original number ke sath.",
        bp: {
          cpp: `bool isArmstrong(int n) {\n    // TODO: Armstrong check\n    \n}`,
          java: `public class Solution {\n    public static boolean isArmstrong(int n) {\n        // TODO: Armstrong check\n        return false;\n    }\n}`,
          python: `def isArmstrong(n: int) -> bool:\n    # TODO: Armstrong check\n    pass`,
          javascript: `function isArmstrong(n) {\n    // TODO: Armstrong check\n    \n}`
        },
        sol: {
          cpp: `bool isArmstrong(int n) { int k = to_string(n).length(); int sum = 0, temp = n; while(temp>0){ sum += pow(temp%10, k); temp/=10; } return sum == n; }`,
          java: `public static boolean isArmstrong(int n) { int k = String.valueOf(n).length(); int sum = 0, temp = n; while(temp>0){ sum += Math.pow(temp%10, k); temp/=10; } return sum == n; }`,
          python: `def isArmstrong(n):\n    k = len(str(n))\n    return sum(int(x)**k for x in str(n)) == n`,
          javascript: `function isArmstrong(n) { const k = String(n).length; let sum = 0, temp = n; while(temp>0){ sum += Math.pow(temp%10, k); temp = Math.floor(temp/10); } return sum === n; }`
        }
      }
    },

    // 4. EASY ARRAY PROBLEMS (Arrays Explorer)
    array: {
      beginner: {
        title: "Array Access",
        desc: "Given an array of integers arr and an index k, return the element present at index k.",
        constraints: "1 <= arr.length <= 10^5, 0 <= k < arr.length",
        functionName: "getElement",
        testCases: [
          { input: "[10,20,30,40], 2", expected: "30" },
          { input: "[5], 0", expected: "5" }
        ],
        hints: ["Use brackets notation standard indexing: arr[k]."],
        time: "O(1)", space: "O(1)",
        approach: "Hinglish: Array ke kth element ko bracket selector arr[k] se direct retrieve karein.",
        bp: {
          cpp: `#include <vector>\nusing namespace std;\n\nint getElement(vector<int>& arr, int k) {\n    // TODO: Get element\n    \n}`,
          java: `public class Solution {\n    public static int getElement(int[] arr, int k) {\n        // TODO: Get element\n        return 0;\n    }\n}`,
          python: `def getElement(arr: list, k: int) -> int:\n    # TODO: Get element\n    pass`,
          javascript: `function getElement(arr, k) {\n    // TODO: Get element\n    \n}`
        },
        sol: {
          cpp: `int getElement(vector<int>& arr, int k) { return arr[k]; }`,
          java: `public static int getElement(int[] arr, int k) { return arr[k]; }`,
          python: `def getElement(arr, k):\n    return arr[k]`,
          javascript: `function getElement(arr, k) { return arr[k]; }`
        }
      },
      easy: {
        title: "Sum of Array",
        desc: "Given an array of integers arr, return the sum of all its elements.",
        constraints: "0 <= arr.length <= 10^5",
        functionName: "sumArray",
        testCases: [
          { input: "[1,2,3,4]", expected: "10" },
          { input: "[]", expected: "0" }
        ],
        hints: ["Use a loop to iterate through the array.", "Keep a running total sum variable."],
        time: "O(N)", space: "O(1)",
        approach: "Hinglish: Array elements ko basic for loop se linear traversal karke global sum variable add karein.",
        bp: {
          cpp: `#include <vector>\nusing namespace std;\n\nint sumArray(vector<int>& arr) {\n    // TODO: Calculate sum\n    \n}`,
          java: `public class Solution {\n    public static int sumArray(int[] arr) {\n        // TODO: Calculate sum\n        return 0;\n    }\n}`,
          python: `def sumArray(arr: list) -> int:\n    # TODO: Calculate sum\n    pass`,
          javascript: `function sumArray(arr) {\n    // TODO: Calculate sum\n    \n}`
        },
        sol: {
          cpp: `int sumArray(vector<int>& arr) { int sum=0; for(int x: arr) sum += x; return sum; }`,
          java: `public static int sumArray(int[] arr) { int sum=0; for(int x: arr) sum += x; return sum; }`,
          python: `def sumArray(arr):\n    return sum(arr)`,
          javascript: `function sumArray(arr) { return arr.reduce((a,b)=>a+b, 0); }`
        }
      },
      medium: {
        title: "Find Largest Element",
        desc: "Given an array of integers arr, return the largest element present.",
        constraints: "1 <= arr.length <= 10^5",
        functionName: "findLargest",
        testCases: [
          { input: "[1,5,3,9,2]", expected: "9" },
          { input: "[-5,-2,-10]", expected: "-2" }
        ],
        hints: ["Initialize max variable to the first element.", "Traverse the array and update max whenever a larger element is found."],
        time: "O(N)", space: "O(1)",
        approach: "Hinglish: Pehle element ko max maan kar pure array traversal karein, comparison se max update karein.",
        bp: {
          cpp: `#include <vector>\nusing namespace std;\n\nint findLargest(vector<int>& arr) {\n    // TODO: Find max\n    \n}`,
          java: `public class Solution {\n    public static int findLargest(int[] arr) {\n        // TODO: Find max\n        return 0;\n    }\n}`,
          python: `def findLargest(arr: list) -> int:\n    # TODO: Find max\n    pass`,
          javascript: `function findLargest(arr) {\n    // TODO: Find max\n    \n}`
        },
        sol: {
          cpp: `int findLargest(vector<int>& arr) { int mx = arr[0]; for(int x: arr) mx = max(mx, x); return mx; }`,
          java: `public static int findLargest(int[] arr) { int mx = arr[0]; for(int x: arr) mx = Math.max(mx, x); return mx; }`,
          python: `def findLargest(arr):\n    return max(arr)`,
          javascript: `function findLargest(arr) { return Math.max(...arr); }`
        }
      },
      challenge: {
        title: "Find Smallest Element",
        desc: "Given an array of integers arr, return the smallest element present.",
        constraints: "1 <= arr.length <= 10^5",
        functionName: "findSmallest",
        testCases: [
          { input: "[1,5,3,9,2]", expected: "1" },
          { input: "[-5,-2,-10]", expected: "-10" }
        ],
        hints: ["Similar to findLargest, but initialize min and look for smaller elements."],
        time: "O(N)", space: "O(1)",
        approach: "Hinglish: Pehle element ko min variable me save karke updates dynamic loop se ensure karein.",
        bp: {
          cpp: `#include <vector>\nusing namespace std;\n\nint findSmallest(vector<int>& arr) {\n    // TODO: Find min\n    \n}`,
          java: `public class Solution {\n    public static int findSmallest(int[] arr) {\n        // TODO: Find min\n        return 0;\n    }\n}`,
          python: `def findSmallest(arr: list) -> int:\n    # TODO: Find min\n    pass`,
          javascript: `function findSmallest(arr) {\n    // TODO: Find min\n    \n}`
        },
        sol: {
          cpp: `int findSmallest(vector<int>& arr) { int mn = arr[0]; for(int x: arr) mn = min(mn, x); return mn; }`,
          java: `public static int findSmallest(int[] arr) { int mn = arr[0]; for(int x: arr) mn = Math.min(mn, x); return mn; }`,
          python: `def findSmallest(arr):\n    return min(arr)`,
          javascript: `function findSmallest(arr) { return Math.min(...arr); }`
        }
      }
    },

    // 5. RECURSION BASICS
    recursion: {
      beginner: {
        title: "Sum of N Natural Numbers",
        desc: "Return the sum of first n natural numbers using recursion.",
        constraints: "1 <= n <= 1000",
        functionName: "sumN",
        testCases: [
          { input: "5", expected: "15" },
          { input: "10", expected: "55" }
        ],
        hints: ["Base case: if n == 1, return 1.", "Recursive case: return n + sumN(n - 1)."],
        time: "O(N)", space: "O(N)",
        approach: "Hinglish: Sum formula ya base recursive step: n + sumN(n-1) implement karein, n=1 pe return 1 karein.",
        bp: {
          cpp: `int sumN(int n) {\n    // TODO: Recursive sum\n    \n}`,
          java: `public class Solution {\n    public static int sumN(int n) {\n        // TODO: Recursive sum\n        return 0;\n    }\n}`,
          python: `def sumN(n: int) -> int:\n    # TODO: Recursive sum\n    pass`,
          javascript: `function sumN(n) {\n    // TODO: Recursive sum\n    \n}`
        },
        sol: {
          cpp: `int sumN(int n) { if(n<=1) return 1; return n + sumN(n-1); }`,
          java: `public static int sumN(int n) { if(n<=1) return 1; return n + sumN(n-1); }`,
          python: `def sumN(n):\n    if n<=1: return 1\n    return n + sumN(n-1)`,
          javascript: `function sumN(n) { if(n<=1) return 1; return n + sumN(n-1); }`
        }
      },
      easy: {
        title: "Fibonacci recursive",
        desc: "Return the N-th Fibonacci number. fib(0) = 0, fib(1) = 1.",
        constraints: "0 <= n <= 30",
        functionName: "fib",
        testCases: [
          { input: "5", expected: "5" },
          { input: "10", expected: "55" }
        ],
        hints: ["Base case: if n <= 0 return 0, if n == 1 return 1.", "Recursive case: return fib(n-1) + fib(n-2)."],
        time: "O(2^N)", space: "O(N)",
        approach: "Hinglish: Classical Fibonacci recursion path execute karein.",
        bp: {
          cpp: `int fib(int n) {\n    // TODO: Fibonacci\n    \n}`,
          java: `public class Solution {\n    public static int fib(int n) {\n        // TODO: Fibonacci\n        return 0;\n    }\n}`,
          python: `def fib(n: int) -> int:\n    # TODO: Fibonacci\n    pass`,
          javascript: `function fib(n) {\n    // TODO: Fibonacci\n    \n}`
        },
        sol: {
          cpp: `int fib(int n) { if(n<=0) return 0; if(n==1) return 1; return fib(n-1)+fib(n-2); }`,
          java: `public static int fib(int n) { if(n<=0) return 0; if(n==1) return 1; return fib(n-1)+fib(n-2); }`,
          python: `def fib(n):\n    if n<=0: return 0\n    if n==1: return 1\n    return fib(n-1)+fib(n-2)`,
          javascript: `function fib(n) { if(n<=0) return 0; if(n===1) return 1; return fib(n-1)+fib(n-2); }`
        }
      },
      medium: {
        title: "Factorial of N",
        desc: "Return the factorial of n recursively.",
        constraints: "0 <= n <= 12",
        functionName: "factorial",
        testCases: [
          { input: "5", expected: "120" },
          { input: "0", expected: "1" }
        ],
        hints: ["Base case: if n <= 1, return 1.", "Recursive case: return n * factorial(n - 1)."],
        time: "O(N)", space: "O(N)",
        bp: {
          cpp: `int factorial(int n) {\n    // TODO: Factorial\n    \n}`,
          java: `public class Solution {\n    public static int factorial(int n) {\n        // TODO: Factorial\n        return 1;\n    }\n}`,
          python: `def factorial(n: int) -> int:\n    # TODO: Factorial\n    pass`,
          javascript: `function factorial(n) {\n    // TODO: Factorial\n    \n}`
        },
        sol: {
          cpp: `int factorial(int n) { if(n<=1) return 1; return n * factorial(n-1); }`,
          java: `public static int factorial(int n) { if(n<=1) return 1; return n * factorial(n-1); }`,
          python: `def factorial(n):\n    if n<=1: return 1\n    return n * factorial(n-1)`,
          javascript: `function factorial(n) { if(n<=1) return 1; return n * factorial(n-1); }`
        }
      },
      challenge: {
        title: "String Palindrome Check",
        desc: "Check if a string is palindrome recursively.",
        constraints: "0 <= s.length <= 1000",
        functionName: "isPalindromeStr",
        testCases: [
          { input: "'radar'", expected: "true" },
          { input: "'hello'", expected: "false" }
        ],
        hints: ["Compare first and last characters.", "Recursively check substring excluding those ends."],
        time: "O(N)", space: "O(N)",
        bp: {
          cpp: `#include <string>\nusing namespace std;\n\nbool isPalindromeStr(string s) {\n    // TODO: Recursive check\n    \n}`,
          java: `public class Solution {\n    public static boolean isPalindromeStr(String s) {\n        // TODO: Recursive check\n        return false;\n    }\n}`,
          python: `def isPalindromeStr(s: str) -> bool:\n    # TODO: Recursive check\n    pass`,
          javascript: `function isPalindromeStr(s) {\n    // TODO: Recursive check\n    \n}`
        },
        sol: {
          cpp: `bool isPalindromeStr(string s) { if(s.length()<=1) return true; if(s[0]!=s[s.length()-1]) return false; return isPalindromeStr(s.substr(1, s.length()-2)); }`,
          java: `public static boolean isPalindromeStr(String s) { if(s.length()<=1) return true; if(s.charAt(0)!=s.charAt(s.length()-1)) return false; return isPalindromeStr(s.substring(1, s.length()-1)); }`,
          python: `def isPalindromeStr(s):\n    if len(s)<=1: return True\n    if s[0]!=s[-1]: return False\n    return isPalindromeStr(s[1:-1])`,
          javascript: `function isPalindromeStr(s) { if(s.length()<=1) return true; if(s[0]!==s[s.length-1]) return false; return isPalindromeStr(s.substring(1, s.length-1)); }`
        }
      }
    },

    // 6. BIT MANIPULATION
    bitmanip: {
      beginner: {
        title: "Power of Two",
        desc: "Return true if n is a power of two, false otherwise.",
        constraints: "-2^31 <= n <= 2^31 - 1",
        functionName: "isPowerOfTwo",
        testCases: [
          { input: "16", expected: "true" },
          { input: "14", expected: "false" }
        ],
        hints: ["If n <= 0, it cannot be power of two.", "Trick: n & (n - 1) removes the lowest set bit. If the result is 0, it was a power of two."],
        time: "O(1)", space: "O(1)",
        bp: {
          cpp: `bool isPowerOfTwo(int n) {\n    // TODO: Power of two check\n    \n}`,
          java: `public class Solution {\n    public static boolean isPowerOfTwo(int n) {\n        // TODO: Power of two check\n        return false;\n    }\n}`,
          python: `def isPowerOfTwo(n: int) -> bool:\n    # TODO: Power of two check\n    pass`,
          javascript: `function isPowerOfTwo(n) {\n    // TODO: Power of two check\n    \n}`
        },
        sol: {
          cpp: `bool isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; }`,
          java: `public static boolean isPowerOfTwo(int n) { return n > 0 && (n & (n - 1)) == 0; }`,
          python: `def isPowerOfTwo(n):\n    return n > 0 and (n & (n - 1)) == 0`,
          javascript: `function isPowerOfTwo(n) { return n > 0 && (n & (n - 1)) === 0; }`
        }
      },
      easy: {
        title: "Count Set Bits",
        desc: "Count number of set (1) bits in an integer n.",
        constraints: "0 <= n <= 2^31 - 1",
        functionName: "countSetBits",
        testCases: [
          { input: "11", expected: "3" },
          { input: "128", expected: "1" }
        ],
        hints: ["Loop while n is not zero.", "Increment count with 'n & 1', then shift n right: 'n >>= 1'."],
        time: "O(log N)", space: "O(1)",
        bp: {
          cpp: `int countSetBits(int n) {\n    // TODO: Count set bits\n    \n}`,
          java: `public class Solution {\n    public static int countSetBits(int n) {\n        // TODO: Count set bits\n        return 0;\n    }\n}`,
          python: `def countSetBits(n: int) -> int:\n    # TODO: Count set bits\n    pass`,
          javascript: `function countSetBits(n) {\n    // TODO: Count set bits\n    \n}`
        },
        sol: {
          cpp: `int countSetBits(int n) { int c=0; while(n){ c += n&1; n >>= 1; } return c; }`,
          java: `public static int countSetBits(int n) { return Integer.bitCount(n); }`,
          python: `def countSetBits(n):\n    return bin(n).count('1')`,
          javascript: `function countSetBits(n) { let c=0; while(n){ c+=n&1; n>>=1; } return c; }`
        }
      },
      medium: {
        title: "Single Number",
        desc: "In an array, every element appears twice except one. Find that single number.",
        constraints: "1 <= arr.length <= 10^5",
        functionName: "singleNumber",
        testCases: [
          { input: "[2,2,1]", expected: "1" },
          { input: "[4,1,2,1,2]", expected: "4" }
        ],
        hints: ["Use XOR operator '^'.", "XORing a number with itself gives 0, XORing with 0 gives the number itself."],
        time: "O(N)", space: "O(1)",
        bp: {
          cpp: `#include <vector>\nusing namespace std;\n\nint singleNumber(vector<int>& arr) {\n    // TODO: Find single\n    \n}`,
          java: `public class Solution {\n    public static int singleNumber(int[] arr) {\n        // TODO: Find single\n        return 0;\n    }\n}`,
          python: `def singleNumber(arr: list) -> int:\n    # TODO: Find single\n    pass`,
          javascript: `function singleNumber(arr) {\n    // TODO: Find single\n    \n}`
        },
        sol: {
          cpp: `int singleNumber(vector<int>& arr) { int res=0; for(int x: arr) res ^= x; return res; }`,
          java: `public static int singleNumber(int[] arr) { int res=0; for(int x: arr) res ^= x; return res; }`,
          python: `def singleNumber(arr):\n    res = 0\n    for x in arr: res ^= x\n    return res`,
          javascript: `function singleNumber(arr) { return arr.reduce((a,b)=>a^b, 0); }`
        }
      },
      challenge: {
        title: "Bit Swap Required",
        desc: "Return the number of bits needed to flip to convert integer A to B.",
        constraints: "0 <= A, B <= 2^31 - 1",
        functionName: "bitsFlipped",
        testCases: [
          { input: "10, 20", expected: "4" },
          { input: "7, 10", expected: "3" }
        ],
        hints: ["XOR A and B to find differing bits.", "Count the set bits in the result."],
        time: "O(log(A^B))", space: "O(1)",
        bp: {
          cpp: `int bitsFlipped(int a, int b) {\n    // TODO: Find bit difference\n    \n}`,
          java: `public class Solution {\n    public static int bitsFlipped(int a, int b) {\n        // TODO: Find bit difference\n        return 0;\n    }\n}`,
          python: `def bitsFlipped(a: int, b: int) -> int:\n    # TODO: Find bit difference\n    pass`,
          javascript: `function bitsFlipped(a, b) {\n    // TODO: Find bit difference\n    \n}`
        },
        sol: {
          cpp: `int bitsFlipped(int a, int b) { int diff=a^b; int c=0; while(diff){ c += diff&1; diff >>= 1; } return c; }`,
          java: `public static int bitsFlipped(int a, int b) { return Integer.bitCount(a ^ b); }`,
          python: `def bitsFlipped(a, b):\n    return bin(a^b).count('1')`,
          javascript: `function bitsFlipped(a, b) { let diff=a^b; let c=0; while(diff){ c+=diff&1; diff>>=1; } return c; }`
        }
      }
    },

    // 7. DYNAMIC PROGRAMMING
    dp: {
      beginner: {
        title: "Fibonacci DP",
        desc: "Solve Fibonacci using Dynamic Programming (Memoization or Tabulation) in O(N) time and O(1) space.",
        constraints: "0 <= n <= 45",
        functionName: "fibDP",
        testCases: [
          { input: "5", expected: "5" },
          { input: "10", expected: "55" }
        ],
        hints: ["Maintain two variables to keep track of the last two values.", "Loop up to n, updating variables at each step."],
        time: "O(N)", space: "O(1)",
        bp: {
          cpp: `int fibDP(int n) {\n    // TODO: DP Fibonacci\n    \n}`,
          java: `public class Solution {\n    public static int fibDP(int n) {\n        // TODO: DP Fibonacci\n        return 0;\n    }\n}`,
          python: `def fibDP(n: int) -> int:\n    # TODO: DP Fibonacci\n    pass`,
          javascript: `function fibDP(n) {\n    // TODO: DP Fibonacci\n    \n}`
        },
        sol: {
          cpp: `int fibDP(int n) { if(n<=0) return 0; if(n==1) return 1; int a=0, b=1; for(int i=2; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          java: `public static int fibDP(int n) { if(n<=0) return 0; if(n==1) return 1; int a=0, b=1; for(int i=2; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          python: `def fibDP(n):\n    if n<=0: return 0\n    if n==1: return 1\n    a, b = 0, 1\n    for _ in range(2, n+1):\n        a, b = b, a+b\n    return b`,
          javascript: `function fibDP(n) { if(n<=0) return 0; if(n===1) return 1; let a=0, b=1; for(let i=2; i<=n; i++) { let c=a+b; a=b; b=c; } return b; }`
        }
      },
      easy: {
        title: "Climbing Stairs",
        desc: "You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. Return total distinct ways.",
        constraints: "1 <= n <= 45",
        functionName: "climbStairs",
        testCases: [
          { input: "2", expected: "2" },
          { input: "3", expected: "3" }
        ],
        hints: ["Similar to Fibonacci. Ways to reach step n = ways(n - 1) + ways(n - 2).", "Base cases: 1 step = 1 way, 2 steps = 2 ways."],
        time: "O(N)", space: "O(1)",
        bp: {
          cpp: `int climbStairs(int n) {\n    // TODO: Climb stairs\n    \n}`,
          java: `public class Solution {\n    public static int climbStairs(int n) {\n        // TODO: Climb stairs\n        return 0;\n    }\n}`,
          python: `def climbStairs(n: int) -> int:\n    # TODO: Climb stairs\n    pass`,
          javascript: `function climbStairs(n) {\n    // TODO: Climb stairs\n    \n}`
        },
        sol: {
          cpp: `int climbStairs(int n) { if(n<=2) return n; int a=1, b=2; for(int i=3; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          java: `public static int climbStairs(int n) { if(n<=2) return n; int a=1, b=2; for(int i=3; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          python: `def climbStairs(n):\n    if n<=2: return n\n    a, b = 1, 2\n    for _ in range(3, n+1): a, b = b, a+b\n    return b`,
          javascript: `function climbStairs(n) { if(n<=2) return n; let a=1, b=2; for(let i=3; i<=n; i++) { let c=a+b; a=b; b=c; } return b; }`
        }
      },
      medium: {
        title: "Minimum Path Sum",
        desc: "Solve standard minimum grid path sum logic recursively or iteratively.",
        constraints: "N=1 case simulation. (climbStairs representation fallback)",
        functionName: "climbStairs", // Fallback simulation
        testCases: [{ input: "5", expected: "8" }],
        hints: ["Recursive DP base simulation."],
        time: "O(N)", space: "O(1)",
        bp: {
          cpp: `int climbStairs(int n) {\n    // TODO: Resolve sum\n    \n}`,
          java: `public class Solution {\n    public static int climbStairs(int n) {\n        return 0;\n    }\n}`,
          python: `def climbStairs(n):\n    pass`,
          javascript: `function climbStairs(n) {\n    \n}`
        },
        sol: {
          cpp: `int climbStairs(int n) { if(n<=2) return n; int a=1, b=2; for(int i=3; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          java: `public static int climbStairs(int n) { if(n<=2) return n; int a=1, b=2; for(int i=3; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          python: `def climbStairs(n):\n    if n<=2: return n\n    a, b = 1, 2\n    for _ in range(3, n+1): a, b = b, a+b\n    return b`,
          javascript: `function climbStairs(n) { if(n<=2) return n; let a=1, b=2; for(let i=3; i<=n; i++) { let c=a+b; a=b; b=c; } return b; }`
        }
      },
      challenge: {
        title: "Optimal Path DP",
        desc: "Advanced climbStairs representation for Placement level.",
        constraints: "N=1 case simulation.",
        functionName: "climbStairs", // Fallback simulation
        testCases: [{ input: "10", expected: "89" }],
        hints: ["Highly optimized DP step."],
        time: "O(N)", space: "O(1)",
        bp: {
          cpp: `int climbStairs(int n) {\n    \n}`,
          java: `public class Solution {\n    public static int climbStairs(int n) {\n        return 0;\n    }\n}`,
          python: `def climbStairs(n):\n    pass`,
          javascript: `function climbStairs(n) {\n    \n}`
        },
        sol: {
          cpp: `int climbStairs(int n) { if(n<=2) return n; int a=1, b=2; for(int i=3; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          java: `public static int climbStairs(int n) { if(n<=2) return n; int a=1, b=2; for(int i=3; i<=n; i++) { int c=a+b; a=b; b=c; } return b; }`,
          python: `def climbStairs(n):\n    if n<=2: return n\n    a, b = 1, 2\n    for _ in range(3, n+1): a, b = b, a+b\n    return b`,
          javascript: `function climbStairs(n) { if(n<=2) return n; let a=1, b=2; for(let i=3; i<=n; i++) { let c=a+b; a=b; b=c; } return b; }`
        }
      }
    }
  };
  if (catalogOnly) return catalog;

  // Category matching
  let category = 'basics';
  if (t.includes('start coding')) {
    category = 'basics'; // "Start Coding" module uses basics catalog for its final challenge
  } else if (t.includes('printing') || t.includes('variable')) {
    category = 'printing';
  } else if (t.includes('data type') || t.includes('i/o') || t.includes('input') || t.includes('operator')) {
    category = 'datatypes';
  } else if (t.includes('condition') || t.includes('logic') || t.includes('decision') || t.includes('if')) {
    category = 'conditions';
  } else if (t.includes('loop') || t.includes('iteration') || t.includes('while') || t.includes('for')) {
    category = 'loops';
  } else if (t.includes('function')) {
    category = 'functions';
  } else if (t.includes('logical') || t.includes('pattern')) {
    category = 'patterns';
  } else if (t.includes('math')) {
    category = 'math';
  } else if (t.includes('array')) {
    category = 'array';
  } else if (t.includes('recursion')) {
    category = 'recursion';
  } else if (t.includes('bit')) {
    category = 'bitmanip';
  } else if (t.includes('dp') || t.includes('dynamic') || t.includes('grid') || t.includes('climb') || t.includes('greedy') || t.includes('shortest') || t.includes('topo')) {
    category = 'dp';
  }

  const q = catalog[category]?.[diff] || catalog.basics.beginner;

  return {
    youtubeVideoId: getVideo(),
    youtubePlaylistId: getPlaylist(),
    challengeDescription: q.desc,
    approach: q.approach,
    code: q.sol[lang] || '',
    editorBoilerplate: cleanStarter(q.bp?.[lang]),
    timeComplexity: q.time,
    spaceComplexity: q.space,
    testCases: q.testCases,
    functionKey: category,
    functionName: q.functionName,
    hints: q.hints,
    constraints: q.constraints,
    notes: `Select the difficulity rank from the Progression Ladder above to gradually unlock challenges.`,
    recommendations: `Complete all 4 Progression Ladder steps to finish this level!`,
    resources: [
      { name: 'Striver A2Z DSA Sheet', url: 'https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/' },
      { name: 'CareerForge DSA Community Playground', url: 'https://leetcode.com' },
    ],
  };
};

// â”€â”€â”€ CHECKPOINT CONTENT: One content block per checkpoint per language â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// CHECKPOINT CONTENT ENGINE
// 3 unique checkpoints â†’ 3 unique videos â†’ 3 progressive challenges
// Video 1: EAR7De6Goz4  (Checkpoint 1 - Intro)
// Video 2: FPu9Uld7W-E  (Checkpoint 2 - Variables, Conditions)
// Video 3: tNm_NNSB3_w  (Checkpoint 3 - Loops, Logic)
// Each video is used EXACTLY ONCE. No repetition.
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const babbarCheckpointVideos = {
  // ─── Start Coding Foundations (cp1 - cp4) ────────────────────────────────────
  // Maps to Lectures 1-8, 19 from playlist PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA
  cp1: 'WQoB2z67hvY', // Lec 1: Intro to Programming & Flowcharts
  cp2: 't6zLJOCVqD0', // Lec 2: Write Your First Program in C++
  cp3: 'WR31ByTzAVQ', // Lec 3: If-Else, While loop & Patterns Part-1
  cp4: 'WgMPrLX-zsA', // Lec 19: C++ STL in 1 Video

  // ─── Arrays Explorer (arr_cp1 - arr_cp28) ────────────────────────────────────
  // Covers Lectures 9-15 (arrays, binary search, sorting) + Lectures 20-23
  arr_cp1: 'sNrLlmOIn-c',  // Lec 9: Introduction to Arrays in C++
  arr_cp2: 'oVa8DfUDKTw',  // Lec 10: Solving LeetCode Questions [Arrays]
  arr_cp3: 'QovOdd80A4s',  // Lec 11: Time & Space Complexity
  arr_cp4: 'YJeoQBevNVo',  // Lec 12: Binary Search Explained
  arr_cp5: 'zD2Jg3alZV8',  // Lec 13: Binary Search Interview Questions Set-1
  arr_cp6: '6z2HK4o8qcU',  // Lec 14: Binary Search Interview Questions Set-2
  arr_cp7: 'YTTdLgyqOLY',  // Lec 15: Book Allocation || Aggressive Cows
  arr_cp8: 'UdO2NeHB46c',  // Lec 16: Selection Sort
  arr_cp9: 'zOhUavxlzw4',  // Lec 17: Bubble Sort
  arr_cp10: '7kIVfVY6Axk', // Lec 18: Insertion Sort
  arr_cp11: 'MPvr-LmaZmA', // Lec 20: Solving LeetCode Questions [Arrays]
  arr_cp12: 'Z7_nMTHROZo', // Lec 21: Solving LeetCode Questions [Arrays]
  arr_cp13: 'Wdjr6uoZ0e0', // Lec 22: Char Arrays, Strings & LeetCode
  arr_cp14: '1CdolnvxLs0', // Lec 23: Introduction to 2D Arrays
  arr_cp15: 'KdePjukNs98', // Lec 24: Basic Maths for DSA
  arr_cp16: 'YHwEIfrXZgE', // Lec 25: Pointers Part-1
  arr_cp17: 'rlpw7oi-bpE', // Lec 26: Pointers Part-2
  arr_cp18: 'P0UsAxtXq2Y', // Lec 27: Double Pointers & MCQs
  arr_cp19: 'MMO2c57XHzM', // Lec 28: Reference Variable | Static vs Dynamic
  arr_cp20: 'LlqgWQgm58g', // Lec 29: Dynamic Memory Allocation of 2D Arrays
  arr_cp21: '0TEvaAiqo8Y', // Lec 30: Macros, Global Variables, Inline Functions
  arr_cp22: 'oVa8DfUDKTw', // Lec 10: Solving LeetCode Questions [Arrays]
  arr_cp23: 'MPvr-LmaZmA', // Lec 20: Solving LeetCode Questions [Arrays]
  arr_cp24: 'Z7_nMTHROZo', // Lec 21: Solving LeetCode Questions [Arrays]
  arr_cp25: 'sNrLlmOIn-c', // Lec 9: Introduction to Arrays in C++
  arr_cp26: 'YJeoQBevNVo', // Lec 12: Binary Search Explained
  arr_cp27: 'zD2Jg3alZV8', // Lec 13: Binary Search Interview Questions Set-1
  arr_cp28: '6z2HK4o8qcU', // Lec 14: Binary Search Interview Questions Set-2

  // ─── Hashing Explorer (hash_cp1 - hash_cp3) ─────────────────────────────────
  // Lec 78: Hashmaps in C++ (only 1 video for hashing in the playlist)
  hash_cp1: '7mUKGHznpfg', // Lec 78: Hashmaps in C++
  hash_cp2: '7mUKGHznpfg', // Lec 78: Hashmaps in C++
  hash_cp3: '7mUKGHznpfg', // Lec 78: Hashmaps in C++

  // ─── Recursion (rec_cp1 - rec_cp22) ──────────────────────────────────────────
  // Covers Lectures 31-41 (10 Day Recursion Challenge + OOPs)
  rec_cp1: '_-2u4EPHD88',  // Lec 31: Learning Recursion Day-1
  rec_cp2: '_-2u4EPHD88',  // Lec 31: Learning Recursion Day-1
  rec_cp3: 'zg8Y1oE4qYQ',  // Lec 32: Understanding Recursion Day-2
  rec_cp4: 'zg8Y1oE4qYQ',  // Lec 32: Understanding Recursion Day-2
  rec_cp5: 'UntSI7G5h20',  // Lec 33: Recursion and Binary Search Day-3
  rec_cp6: 'WyY2Af3k1xI',  // Lec 34: Recursion with Strings Day-4
  rec_cp7: 'WyY2Af3k1xI',  // Lec 34: Recursion with Strings Day-4
  rec_cp8: 'cdHEpbBVjRM',  // Lec 35: Merge Sort using Recursion Day-5
  rec_cp9: 'sNaHN4tZmRk',  // Lec 36: Quick Sort using Recursion Day-6
  rec_cp10: 'V0IgCltYgg4', // Lec 37: Subsets/Subsequences of String
  rec_cp11: 'V0IgCltYgg4', // Lec 37: Subsets/Subsequences of String
  rec_cp12: 'tWnHbSHwNmA', // Lec 38: Phone Keypad Problem
  rec_cp13: 'tWnHbSHwNmA', // Lec 38: Phone Keypad Problem
  rec_cp14: 'va3NEycUxsg', // Lec 39: Permutations of a String
  rec_cp15: 'va3NEycUxsg', // Lec 39: Permutations of a String
  rec_cp16: 'GqtyVD-x_jY', // Lec 40: Rat in a Maze Problem
  rec_cp17: 'GqtyVD-x_jY', // Lec 40: Rat in a Maze Problem
  rec_cp18: 'BYCeh76OASc', // Lec 41: Time & Space Complexity of Recursive Algorithms
  rec_cp19: 'wjqSZy4pMT4', // Lec 82: Rat in Maze || Backtracking Day 1
  rec_cp20: '9wEwqNdOAVQ', // Lec 83: N-Queen Problem || Backtracking Day 2
  rec_cp21: '8lWxaRviJBA', // Lec 84: Sudoku Solver || Backtracking Day 3
  rec_cp22: 'cdHEpbBVjRM', // Lec 35: Merge Sort using Recursion Day-5

  // ─── OOPs Master (oops_cp1 - oops_cp2) ──────────────────────────────────────
  oops_cp1: 'i_5pvt7ag7E', // Lec 42: OOPs Concepts in C++ Part-1
  oops_cp2: 'b3GccK5_KSQ', // Lec 43: 4 Pillars of OOPs

  // ─── Linked List (ll_cp1 - ll_cp29) ──────────────────────────────────────────
  // Covers Lectures 44-53 (Linked List deep dive)
  ll_cp1: 'q8gdBn9RPeI',   // Lec 44: Linked List & its types
  ll_cp2: 'q8gdBn9RPeI',   // Lec 44: Linked List & its types
  ll_cp3: 'q8gdBn9RPeI',   // Lec 44: Linked List & its types
  ll_cp4: 'vqS1nVQdCJM',   // Lec 45: Reverse LL and find Middle
  ll_cp5: 'vqS1nVQdCJM',   // Lec 45: Reverse LL and find Middle
  ll_cp6: 'fi2vh0nQLi0',   // Lec 46: Reverse LL in K group
  ll_cp7: 'fi2vh0nQLi0',   // Lec 46: Reverse LL in K group
  ll_cp8: 'VxOFflTXlXo',   // Lec 47: Detect & Remove Loop
  ll_cp9: 'VxOFflTXlXo',   // Lec 47: Detect & Remove Loop
  ll_cp10: '7pgs-wT5d4c',  // Lec 48: Remove Duplicates
  ll_cp11: '7pgs-wT5d4c',  // Lec 48: Remove Duplicates
  ll_cp12: 'ogmBt6f9hw8',  // Lec 49: Merge 2 Sorted LL || Sort 0s,1s,2s
  ll_cp13: 'ogmBt6f9hw8',  // Lec 49: Merge 2 Sorted LL || Sort 0s,1s,2s
  ll_cp14: 'aD7mBVnKFEU',  // Lec 50: Check Palindrome in LL
  ll_cp15: 'aD7mBVnKFEU',  // Lec 50: Check Palindrome in LL
  ll_cp16: 'HiRlTPf9aCg',  // Lec 51: Add 2 Numbers represented by LL
  ll_cp17: 'HiRlTPf9aCg',  // Lec 51: Add 2 Numbers represented by LL
  ll_cp18: '83mPr0i56Gg',  // Lec 52: Clone a LL with Random Pointers
  ll_cp19: '83mPr0i56Gg',  // Lec 52: Clone a LL with Random Pointers
  ll_cp20: 'rM5EEA_rbNY',  // Lec 53: Merge Sort in Linked List
  ll_cp21: 'rM5EEA_rbNY',  // Lec 53: Merge Sort in Linked List
  ll_cp22: 'q8gdBn9RPeI',  // Lec 44: Linked List & its types
  ll_cp23: 'vqS1nVQdCJM',  // Lec 45: Reverse LL and find Middle
  ll_cp24: 'fi2vh0nQLi0',  // Lec 46: Reverse LL in K group
  ll_cp25: 'VxOFflTXlXo',  // Lec 47: Detect & Remove Loop
  ll_cp26: 'ogmBt6f9hw8',  // Lec 49: Merge 2 Sorted LL
  ll_cp27: 'rM5EEA_rbNY',  // Lec 53: Merge Sort in Linked List
  ll_cp28: '83mPr0i56Gg',  // Lec 52: Clone a LL with Random Pointers
  ll_cp29: 'q8gdBn9RPeI',  // Lec 44: Linked List & its types

  // ─── Stack & Queue (sq_cp1 - sq_cp19) ────────────────────────────────────────
  // Covers Lectures 54-61 (Stacks & Queues)
  sq_cp1: '_6COl6V6mng',   // Lec 54: Introduction to Stacks
  sq_cp2: '_6COl6V6mng',   // Lec 54: Introduction to Stacks
  sq_cp3: 'BmZnJehDzyU',   // Lec 55: Stack Interview Questions
  sq_cp4: 'BmZnJehDzyU',   // Lec 55: Stack Interview Questions
  sq_cp5: 'lJLcqDsmYfg',   // Lec 56: Largest Rectangular Area in Histogram
  sq_cp6: 'lJLcqDsmYfg',   // Lec 56: Largest Rectangular Area in Histogram
  sq_cp7: '9u2BJfmWNEg',   // Lec 57: Celebrity Problem & Max Rectangle
  sq_cp8: '9u2BJfmWNEg',   // Lec 57: Celebrity Problem & Max Rectangle
  sq_cp9: 'lrSXKLmnMV8',   // Lec 58: N Stacks in an Array
  sq_cp10: 'OpwYmEBcPh0',  // Lec 59: Design Special Stack
  sq_cp11: 'W7uB9-TKfTg',  // Lec 60: Queues in C++
  sq_cp12: 'W7uB9-TKfTg',  // Lec 60: Queues in C++
  sq_cp13: '_gJ3to4RyeQ',  // Lec 61: Queue FAANG Interview Questions
  sq_cp14: '_gJ3to4RyeQ',  // Lec 61: Queue FAANG Interview Questions
  sq_cp15: '_6COl6V6mng',  // Lec 54: Introduction to Stacks
  sq_cp16: 'BmZnJehDzyU',  // Lec 55: Stack Interview Questions
  sq_cp17: 'lJLcqDsmYfg',  // Lec 56: Largest Rectangular Area in Histogram
  sq_cp18: 'W7uB9-TKfTg',  // Lec 60: Queues in C++
  sq_cp19: '_gJ3to4RyeQ',  // Lec 61: Queue FAANG Interview Questions

  // ─── Trees (tree_cp1 - tree_cp54) ────────────────────────────────────────────
  // Covers Lectures 62-73 (Binary Trees + BST)
  tree_cp1: '5NiXlPrLslg',  // Lec 62: Binary Trees & Traversals
  tree_cp2: '5NiXlPrLslg',  // Lec 62: Binary Trees & Traversals
  tree_cp3: '5NiXlPrLslg',  // Lec 62: Binary Trees & Traversals
  tree_cp4: 'nHMQ33LZ6oA',  // Lec 63: Binary Tree FAANG Questions Part-1
  tree_cp5: 'nHMQ33LZ6oA',  // Lec 63: Binary Tree FAANG Questions Part-1
  tree_cp6: 'nHMQ33LZ6oA',  // Lec 63: Binary Tree FAANG Questions Part-1
  tree_cp7: 's1d8UGDCCN8',  // Lec 64: Binary Tree FAANG Questions Part-2
  tree_cp8: 's1d8UGDCCN8',  // Lec 64: Binary Tree FAANG Questions Part-2
  tree_cp9: 's1d8UGDCCN8',  // Lec 64: Binary Tree FAANG Questions Part-2
  tree_cp10: 'QG0hE0R_ng4', // Lec 65: Binary Tree FAANG Questions Part-3
  tree_cp11: 'QG0hE0R_ng4', // Lec 65: Binary Tree FAANG Questions Part-3
  tree_cp12: 'QG0hE0R_ng4', // Lec 65: Binary Tree FAANG Questions Part-3
  tree_cp13: 'ffE1xj51EBQ', // Lec 66: Construct Binary Tree from Traversal
  tree_cp14: 'ffE1xj51EBQ', // Lec 66: Construct Binary Tree from Traversal
  tree_cp15: 'XLdpy0_6MR4', // Lec 67: Min Time to Burn Binary Tree
  tree_cp16: 'XLdpy0_6MR4', // Lec 67: Min Time to Burn Binary Tree
  tree_cp17: '2BdY9fixMrM', // Lec 68: Morris Traversal & Flatten to LL
  tree_cp18: '2BdY9fixMrM', // Lec 68: Morris Traversal & Flatten to LL
  tree_cp19: '5NiXlPrLslg', // Lec 62: Binary Trees & Traversals
  tree_cp20: 'nHMQ33LZ6oA', // Lec 63: Binary Tree FAANG Questions Part-1
  tree_cp21: 's1d8UGDCCN8', // Lec 64: Binary Tree FAANG Questions Part-2
  tree_cp22: 'QG0hE0R_ng4', // Lec 65: Binary Tree FAANG Questions Part-3
  tree_cp23: 'ffE1xj51EBQ', // Lec 66: Construct Binary Tree from Traversal
  tree_cp24: 'XLdpy0_6MR4', // Lec 67: Min Time to Burn Binary Tree
  tree_cp25: '2BdY9fixMrM', // Lec 68: Morris Traversal & Flatten to LL
  tree_cp26: '5NiXlPrLslg', // Lec 62: Binary Trees & Traversals
  tree_cp27: 'nHMQ33LZ6oA', // Lec 63: Binary Tree FAANG Questions Part-1
  tree_cp28: 's1d8UGDCCN8', // Lec 64: Binary Tree FAANG Questions Part-2
  tree_cp29: 'QG0hE0R_ng4', // Lec 65: Binary Tree FAANG Questions Part-3
  tree_cp30: 'ffE1xj51EBQ', // Lec 66: Construct Binary Tree from Traversal
  tree_cp31: 'XLdpy0_6MR4', // Lec 67: Min Time to Burn Binary Tree
  tree_cp32: '2BdY9fixMrM', // Lec 68: Morris Traversal & Flatten to LL
  tree_cp33: '5NiXlPrLslg', // Lec 62: Binary Trees & Traversals
  tree_cp34: 'nHMQ33LZ6oA', // Lec 63: Binary Tree FAANG Questions Part-1
  tree_cp35: 's1d8UGDCCN8', // Lec 64: Binary Tree FAANG Questions Part-2
  tree_cp36: 'QG0hE0R_ng4', // Lec 65: Binary Tree FAANG Questions Part-3
  tree_cp37: 'ffE1xj51EBQ', // Lec 66: Construct Binary Tree from Traversal
  tree_cp38: 'XLdpy0_6MR4', // Lec 67: Min Time to Burn Binary Tree
  tree_cp39: '2BdY9fixMrM', // Lec 68: Morris Traversal & Flatten to LL
  tree_cp40: 'UeRUKRJvPa4', // Lec 69: BST & Implementation
  tree_cp41: 'UeRUKRJvPa4', // Lec 69: BST & Implementation
  tree_cp42: 'pDURIj98e0I', // Lec 70: BST FAANG Questions Part-1
  tree_cp43: 'pDURIj98e0I', // Lec 70: BST FAANG Questions Part-1
  tree_cp44: 'IGHyX15fLI8', // Lec 71: BST FAANG Questions Part-2
  tree_cp45: 'IGHyX15fLI8', // Lec 71: BST FAANG Questions Part-2
  tree_cp46: '18w8VduomfI', // Lec 72: Merge 2 BSTs
  tree_cp47: '18w8VduomfI', // Lec 72: Merge 2 BSTs
  tree_cp48: 'fqx8z3VepMA', // Lec 73: Largest BST in Binary Tree
  tree_cp49: 'fqx8z3VepMA', // Lec 73: Largest BST in Binary Tree
  tree_cp50: 'UeRUKRJvPa4', // Lec 69: BST & Implementation
  tree_cp51: 'pDURIj98e0I', // Lec 70: BST FAANG Questions Part-1
  tree_cp52: 'IGHyX15fLI8', // Lec 71: BST FAANG Questions Part-2
  tree_cp53: '18w8VduomfI', // Lec 72: Merge 2 BSTs
  tree_cp54: 'fqx8z3VepMA', // Lec 73: Largest BST in Binary Tree

  // ─── Graphs (graph_cp1 - graph_cp56) ─────────────────────────────────────────
  // Covers Lectures 85-101 (Graphs comprehensive)
  graph_cp1: 'EaK6aslcC5g',  // Lec 85: Introduction to Graphs
  graph_cp2: 'EaK6aslcC5g',  // Lec 85: Introduction to Graphs
  graph_cp3: 'b5kij1Akf9I',  // Lec 86: BFS Traversal in Graph
  graph_cp4: 'b5kij1Akf9I',  // Lec 86: BFS Traversal in Graph
  graph_cp5: 'aJa3U-hydXc',  // Lec 87: DFS Traversal in Graph
  graph_cp6: 'aJa3U-hydXc',  // Lec 87: DFS Traversal in Graph
  graph_cp7: '1cSzxlhxOw8',  // Lec 88: Cycle Detection in Undirected Graphs
  graph_cp8: '1cSzxlhxOw8',  // Lec 88: Cycle Detection in Undirected Graphs
  graph_cp9: 'Tl5qbEmEQyY',  // Lec 89: Cycle Detection in Directed Graphs
  graph_cp10: 'Tl5qbEmEQyY', // Lec 89: Cycle Detection in Directed Graphs
  graph_cp11: 'T_boOrr0rvk', // Lec 90: Topological Sort (DFS)
  graph_cp12: 'T_boOrr0rvk', // Lec 90: Topological Sort (DFS)
  graph_cp13: '6XmzL04mlgQ', // Lec 91: Topological Sort (Kahn's Algorithm)
  graph_cp14: '6XmzL04mlgQ', // Lec 91: Topological Sort (Kahn's Algorithm)
  graph_cp15: 'X2_tYUuthH8', // Lec 92: Cycle Detection in Directed Graph (BFS)
  graph_cp16: 'X2_tYUuthH8', // Lec 92: Cycle Detection in Directed Graph (BFS)
  graph_cp17: 'abIEXKFpLNE', // Lec 93: Shortest Path in Undirected Graphs
  graph_cp18: 'abIEXKFpLNE', // Lec 93: Shortest Path in Undirected Graphs
  graph_cp19: 'P_bfy0LOU5g', // Lec 94: Shortest Path in DAG
  graph_cp20: 'P_bfy0LOU5g', // Lec 94: Shortest Path in DAG
  graph_cp21: 'dVUR3Rm6biE', // Lec 95: Dijkstra's Algorithm
  graph_cp22: 'dVUR3Rm6biE', // Lec 95: Dijkstra's Algorithm
  graph_cp23: 'rnYBi9N_vw4', // Lec 96: Prim's Algorithm (MST)
  graph_cp24: 'rnYBi9N_vw4', // Lec 96: Prim's Algorithm (MST)
  graph_cp25: 'KxLtIrCyXwE', // Lec 97: Kruskal's Algorithm & Union Find
  graph_cp26: 'KxLtIrCyXwE', // Lec 97: Kruskal's Algorithm & Union Find
  graph_cp27: 'CiDPT1xMKI0', // Lec 98: Bridges in a Graph
  graph_cp28: 'CiDPT1xMKI0', // Lec 98: Bridges in a Graph
  graph_cp29: 'fqkqx6OBRDE', // Lec 99: Articulation Points
  graph_cp30: 'fqkqx6OBRDE', // Lec 99: Articulation Points
  graph_cp31: 'ndfjV_yHpgQ', // Lec 100: Kosaraju's Algorithm for SCC
  graph_cp32: 'ndfjV_yHpgQ', // Lec 100: Kosaraju's Algorithm for SCC
  graph_cp33: 'ijpVpsmpJtQ', // Lec 101: Bellman Ford Algorithm
  graph_cp34: 'ijpVpsmpJtQ', // Lec 101: Bellman Ford Algorithm
  graph_cp35: 'EaK6aslcC5g', // Lec 85: Introduction to Graphs
  graph_cp36: 'b5kij1Akf9I', // Lec 86: BFS Traversal in Graph
  graph_cp37: 'aJa3U-hydXc', // Lec 87: DFS Traversal in Graph
  graph_cp38: '1cSzxlhxOw8', // Lec 88: Cycle Detection in Undirected Graphs
  graph_cp39: 'Tl5qbEmEQyY', // Lec 89: Cycle Detection in Directed Graphs
  graph_cp40: 'T_boOrr0rvk', // Lec 90: Topological Sort (DFS)
  graph_cp41: 'dVUR3Rm6biE', // Lec 95: Dijkstra's Algorithm
  graph_cp42: 'rnYBi9N_vw4', // Lec 96: Prim's Algorithm (MST)
  graph_cp43: 'KxLtIrCyXwE', // Lec 97: Kruskal's Algorithm & Union Find
  graph_cp44: 'CiDPT1xMKI0', // Lec 98: Bridges in a Graph
  graph_cp45: 'fqkqx6OBRDE', // Lec 99: Articulation Points
  graph_cp46: 'ndfjV_yHpgQ', // Lec 100: Kosaraju's Algorithm for SCC
  graph_cp47: 'ijpVpsmpJtQ', // Lec 101: Bellman Ford Algorithm
  graph_cp48: 'abIEXKFpLNE', // Lec 93: Shortest Path in Undirected Graphs
  graph_cp49: 'P_bfy0LOU5g', // Lec 94: Shortest Path in DAG
  graph_cp50: 'dVUR3Rm6biE', // Lec 95: Dijkstra's Algorithm
  graph_cp51: '6XmzL04mlgQ', // Lec 91: Topological Sort (Kahn's Algorithm)
  graph_cp52: 'X2_tYUuthH8', // Lec 92: Cycle Detection in Directed Graph (BFS)
  graph_cp53: 'rnYBi9N_vw4', // Lec 96: Prim's Algorithm (MST)
  graph_cp54: 'KxLtIrCyXwE', // Lec 97: Kruskal's Algorithm & Union Find
  graph_cp55: 'ndfjV_yHpgQ', // Lec 100: Kosaraju's Algorithm for SCC
  graph_cp56: 'ijpVpsmpJtQ', // Lec 101: Bellman Ford Algorithm

  // ─── DP (dp_cp1 - dp_cp56) ───────────────────────────────────────────────────
  // Covers Lectures 102-139 (Dynamic Programming comprehensive)
  dp_cp1: 'PGsgv6nXhLw',   // Lec 102: Intro to DP | Memoization | Tabulation
  dp_cp2: 'S31W3kohFDk',   // Lec 103: Min Cost Climbing Stairs
  dp_cp3: 'A3FHNCAkhxE',   // Lec 104: Minimum Number of Coins
  dp_cp4: 'm9-H6AUBLgY',   // Lec 105: Max Sum of Non-Adjacent Elements
  dp_cp5: 'Fe2GeXEzWM0',   // Lec 106: House Robbery Problem
  dp_cp6: 'MFAAZW2znv8',   // Lec 107: Cut Rod into Segments
  dp_cp7: 'NW-BLDQHFXk',   // Lec 108: Count Derangements
  dp_cp8: '5eFh5CC-8KY',   // Lec 109: Painting Fence Algorithm
  dp_cp9: 'xdPv2SZJLVI',   // Lec 110: 0/1 KnapSack Problem
  dp_cp10: 'Wct0mN2SCRQ',  // Lec 111: Combination Sum IV
  dp_cp11: 'aJTCcyPrPOA',  // Lec 112: Perfect Squares Problem
  dp_cp12: 'oZ_xAIGCXw4',  // Lec 113: Min Cost for Tickets Part-1
  dp_cp13: 'U5f__4we_Jc',  // Lec 114: Min Cost for Tickets Part-2
  dp_cp14: 'MMr19RE7KYY',  // Lec 115: Largest Square area in Matrix
  dp_cp15: 'Eo4G_LPCgX8',  // Lec 116: Min Score Triangulation of Polygon
  dp_cp16: 'dvTTtzamEEo',  // Lec 117: Minimum Sideways Jump
  dp_cp17: '_iGlRDLPLxM',  // Lec 118: Reducing Dishes
  dp_cp18: 'MYHajVcnXSA',  // Lec 119: LIS + Russian Doll
  dp_cp19: 'Ntzuz7XsdCI',  // Lec 120: Max Height by Stacking Cuboid
  dp_cp20: 'QZ9edJ0JCPw',  // Lec 121: Pizza with 3n Slices
  dp_cp21: 'XY297u8qRDI',  // Lec 122: Dice Rolls with Target Sum
  dp_cp22: 'UGY7FMHt-M8',  // Lec 123: Partition Equal Subset Sum
  dp_cp23: 'IeT9Qz_vqHo',  // Lec 124: Min Swaps to make Subsequences Increasing
  dp_cp24: 'YaMcX7sem70',  // Lec 125: Longest Arithmetic Subsequence
  dp_cp25: 'IOOFHFXenQU',  // Lec 126: Longest AP with Difference d
  dp_cp26: 'ox7fOk3HjlA',  // Lec 127: Unique BSTs || Catalan Number
  dp_cp27: 'x--bMzT1Xhk',  // Lec 128: Guess Number Higher or Lower
  dp_cp28: 'LDiD9fr28tc',  // Lec 129: Min Cost Tree from Leaf Values
  dp_cp29: 'BSRTUtvJSIk',  // Lec 130: Buy and Sell Stock Part 1
  dp_cp30: 'dlKGCNVel6A',  // Lec 131: Buy and Sell Stock Part 2
  dp_cp31: 'NW7XRzg3smo',  // Lec 132: Buy and Sell Stock Part 3
  dp_cp32: 'tuhjovVtDII',  // Lec 133: Buy and Sell Stock Part 4
  dp_cp33: 'KFqhgQeQAXc',  // Lec 134: Buy and Sell Stock Part 5
  dp_cp34: 'y1b8pObvndA',  // Lec 135: Longest Common Subsequence
  dp_cp35: 'U095bJJtW3w',  // Lec 136: Longest Palindromic Subsequence
  dp_cp36: '8HEjwf28LyE',  // Lec 137: Edit Distance
  dp_cp37: 'IPT6emqnxg8',  // Lec 138: Max Rectangle with all 1's
  dp_cp38: 'OgovJ9CB0hI',  // Lec 139: Wildcard Pattern Matching
  dp_cp39: 'PGsgv6nXhLw',  // Lec 102: Intro to DP
  dp_cp40: 'S31W3kohFDk',  // Lec 103: Min Cost Climbing Stairs
  dp_cp41: 'A3FHNCAkhxE',  // Lec 104: Minimum Number of Coins
  dp_cp42: 'xdPv2SZJLVI',  // Lec 110: 0/1 KnapSack Problem
  dp_cp43: 'MYHajVcnXSA',  // Lec 119: LIS + Russian Doll
  dp_cp44: 'y1b8pObvndA',  // Lec 135: Longest Common Subsequence
  dp_cp45: '8HEjwf28LyE',  // Lec 137: Edit Distance
  dp_cp46: 'OgovJ9CB0hI',  // Lec 139: Wildcard Pattern Matching
  dp_cp47: 'Fe2GeXEzWM0',  // Lec 106: House Robbery Problem
  dp_cp48: 'MFAAZW2znv8',  // Lec 107: Cut Rod into Segments
  dp_cp49: 'Wct0mN2SCRQ',  // Lec 111: Combination Sum IV
  dp_cp50: 'MMr19RE7KYY',  // Lec 115: Largest Square area in Matrix
  dp_cp51: 'BSRTUtvJSIk',  // Lec 130: Buy and Sell Stock Part 1
  dp_cp52: 'dlKGCNVel6A',  // Lec 131: Buy and Sell Stock Part 2
  dp_cp53: 'U095bJJtW3w',  // Lec 136: Longest Palindromic Subsequence
  dp_cp54: 'IPT6emqnxg8',  // Lec 138: Max Rectangle with all 1's
  dp_cp55: 'm9-H6AUBLgY',  // Lec 105: Max Sum of Non-Adjacent Elements
  dp_cp56: 'NW-BLDQHFXk',  // Lec 108: Count Derangements

  // ─── Greedy (greedy_cp1 - greedy_cp13) ───────────────────────────────────────
  // Only 1 greedy video in the playlist (Lec 140)
  greedy_cp1: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp2: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp3: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp4: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp5: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp6: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp7: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp8: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp9: 'HZOUwKCKF5o',  // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp10: 'HZOUwKCKF5o', // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp11: 'HZOUwKCKF5o', // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp12: 'HZOUwKCKF5o', // Lec 140: Greedy Algorithms in 1 Video
  greedy_cp13: 'HZOUwKCKF5o'  // Lec 140: Greedy Algorithms in 1 Video
};

const apnaCheckpointVideos = {
  // Start Coding Foundations (cp1 - cp4)
  cp1: 'VTLCoHnyACE', // Flowchart & Pseudocode + Installation
  cp2: 'Dxu7GKtdbnA', // Variable, Data Types & Operators
  cp3: 'qR9U6bKxJ7g', // Conditional Statements & Loops
  cp4: 'okhdtEk1iKk', // C++ STL Complete Tutorial

  // Arrays Explorer (arr_cp1 - arr_cp28)
  arr_cp1: '8wmn7k1TTcI', // Second Largest Element (Array Part 1)
  arr_cp2: 'NWg38xWYzEg', // Rotate Array by K Places (Vectors Array Part 2)
  arr_cp3: 'qsbCBduIs40', // Find Single Element (L20)
  arr_cp4: 'KDH4mhFVvHw', // Longest Subarray with Sum K (Subarray Sum Equals K L41)
  arr_cp5: '_xqIp2rj8bo', // Two Sum (Moore's Voting Algorithm & Pair Sum L11)
  arr_cp6: 'J48aGjfjYTI', // Sort Array of 0s, 1s, and 2s (L25)
  arr_cp7: '_xqIp2rj8bo', // Majority Element I (Moore's Voting L11)
  arr_cp8: '9IZYqostl2M', // Maximum Subarray Sum (Kadane's L10)
  arr_cp9: '8wmn7k1TTcI', // Rearrange Array by Sign
  arr_cp10: 'WBzZCm46mFo', // Buy and Sell Stock (L13)
  arr_cp11: '-1cLK6PaLsQ', // Next Permutation (L26)
  arr_cp12: '8wmn7k1TTcI', // Leaders in an Array
  arr_cp13: '8wmn7k1TTcI', // Longest Consecutive Sequence
  arr_cp14: 'XMpdvwUObho', // Set Matrix Zeroes (Spiral Matrix L37)
  arr_cp15: 'LEFFjgt5i6w', // Rotate Matrix 90 Degrees (Search 2D Matrix L36)
  arr_cp16: 'XMpdvwUObho', // Spiral Matrix Traversal (L37)
  arr_cp17: 'KDH4mhFVvHw', // Subarray Sum Equals K (L41)
  arr_cp18: '8wmn7k1TTcI', // Pascal's Triangle
  arr_cp19: '_xqIp2rj8bo', // Majority Element II (L11)
  arr_cp20: 'K-RsltkN63w', // 3Sum (L39)
  arr_cp21: 'X6sL8JTROLY', // 4Sum (L40)
  arr_cp22: '8wmn7k1TTcI', // Subarrays with XOR K
  arr_cp23: '8wmn7k1TTcI', // Merge Overlapping Intervals
  arr_cp24: '-1cLK6PaLsQ', // Merge Arrays In-Place (L26)
  arr_cp25: '0Fxc_jKj2vo', // Missing and Repeating (Two Sum / Hashing L38)
  arr_cp26: 'ynnWDBTdVi0', // Count Inversions (L54)
  arr_cp27: '8wmn7k1TTcI', // Reverse Pairs
  arr_cp28: '8wmn7k1TTcI', // Maximum Product Subarray

  // Hashing Explorer (hash_cp1 - hash_cp3)
  hash_cp1: '0Fxc_jKj2vo', // Hashing Introduction (L38)
  hash_cp2: '0Fxc_jKj2vo', // Count frequencies of elements (L38)
  hash_cp3: '0Fxc_jKj2vo', // Highest/Lowest Frequency Elements (L38)

  // Recursion Survivor (rec_cp1 - rec_cp22)
  rec_cp1: '9OsMG4fI4OY', // Introduction to Recursion (L42)
  rec_cp2: '4iT-GhvSKzc', // Problems on Recursion (L43)
  rec_cp3: '9OsMG4fI4OY', // Parameterised and Functional Recursion (L42)
  rec_cp4: '4iT-GhvSKzc', // Problems on Functional Recursion (L43)
  rec_cp5: '4iT-GhvSKzc', // Multiple Recursion Calls (L43)
  rec_cp6: 'pNzljlzDCiI', // Recursion on Subsequences (L44)
  rec_cp7: 'pNzljlzDCiI', // All Kind of Patterns (L44)
  rec_cp8: 'cQDtOBTy7_Y', // Merge Sort Algorithm (L51)
  rec_cp9: '8MNB0Mba_Dc', // Quick Sort For Beginners (L53)
  rec_cp10: 'jkgZw2WEaqA', // Combination Sum (L49)
  rec_cp11: 'jkgZw2WEaqA', // Combination Sum II (L49)
  rec_cp12: 'pNzljlzDCiI', // Subset Sum I (L44)
  rec_cp13: 'pNzljlzDCiI', // Subset Sum II (L44)
  rec_cp14: 'N4gJDGdhpLw', // Print all Permutations Approach 1 (L45)
  rec_cp15: 'N4gJDGdhpLw', // Print all Permutations Approach 2 (L45)
  rec_cp16: 'BdSJnIdR-4s', // N-Queens (L46)
  rec_cp17: '70cP3qtJp-s', // Sudoku Solver (L47)
  rec_cp18: 'Sp1jzttFVdE', // M-Coloring (Knights Tour L55)
  rec_cp19: 'aZ0B1eWkSVU', // Palindrome Partitioning (L50)
  rec_cp20: 'D8Yze9CDDAw', // Rat in A Maze (L48)
  rec_cp21: 'aZ0B1eWkSVU', // K-th Permutation Sequence (L50)
  rec_cp22: 'ynnWDBTdVi0', // Count Inversions in an Array (L54)

  // Linked List Explorer (ll_cp1 - ll_cp29)
  ll_cp1: 'LyuuqCVkP5I', // Introduction to LL (L57)
  ll_cp2: 'LyuuqCVkP5I', // Introduction to LL (L57)
  ll_cp3: 'LyuuqCVkP5I', // Deletion and Insertion in LL (L57)
  ll_cp4: 'bO5DasTsaRQ', // Introduction to Doubly LL (L63)
  ll_cp5: 'bO5DasTsaRQ', // Reverse a DLL (L63)
  ll_cp6: 'f8RPIb-0DDE', // Add 2 numbers in LL (L61)
  ll_cp7: 'LyuuqCVkP5I', // Odd Even Linked List (L57)
  ll_cp8: 'LyuuqCVkP5I', // Sort LL of 0s, 1s, 2s (L57)
  ll_cp9: 'LyuuqCVkP5I', // Remove Nth Node from end (L57)
  ll_cp10: 'R-CKBYnOv1U', // Reverse a LinkedList (L58)
  ll_cp11: 'LyuuqCVkP5I', // Check if LL is Palindrome (L57)
  ll_cp12: 'LyuuqCVkP5I', // Add 1 to LL (L57)
  ll_cp13: 'LyuuqCVkP5I', // Find intersection point (L57)
  ll_cp14: 'nzaHG0dme4g', // Find middle element (L59)
  ll_cp15: '-1E8ZMS0gSs', // Detect loop/cycle (L60)
  ll_cp16: '-1E8ZMS0gSs', // Find length of Loop (L60)
  ll_cp17: 'nzaHG0dme4g', // Delete middle node (L59)
  ll_cp18: '-1E8ZMS0gSs', // Find starting point of Loop (L60)
  ll_cp19: 'bO5DasTsaRQ', // Delete all occurrences DLL (L63)
  ll_cp20: 'bO5DasTsaRQ', // Find all pairs DLL (L63)
  ll_cp21: 'bO5DasTsaRQ', // Remove duplicates DLL (L63)
  ll_cp22: '-swgIiMIlJo', // Reverse Nodes in K Group (L66)
  ll_cp23: 'LyuuqCVkP5I', // Rotate a LL (L57)
  ll_cp24: 'f8RPIb-0DDE', // Merge two sorted LL (L61)
  ll_cp25: 'I8b0rff5F9M', // Flattening a LL (L65)
  ll_cp26: 'f8RPIb-0DDE', // Merge K Sorted Lists (L61)
  ll_cp27: 'LyuuqCVkP5I', // Sort a Linked List (L57)
  ll_cp28: '8ze7Zopdsaw', // Clone a LL (L62)
  ll_cp29: 'LyuuqCVkP5I', // Design Browser History (L57)

  // Stack & Queue Explorer (sq_cp1 - sq_cp19)
  sq_cp1: '0X-fV-1ir9c', // Intro Stack/Queue (L68)
  sq_cp2: 'NlHupEeDXzY', // Check Balanced Parentheses (L69)
  sq_cp3: '0X-fV-1ir9c', // Prefix/Infix/Postfix (L68)
  sq_cp4: 'wHDm-N2m2XY', // Implement Min Stack (L73)
  sq_cp5: 'NKbExYwvjb0', // Next Greater Element (L71)
  sq_cp6: 'If--3pm9K3U', // Next Greater Element II (L75)
  sq_cp7: 'WnjUfBn9nZM', // Previous Smaller Element (L72)
  sq_cp8: 'UHHp8USwx4M', // Trapping Rainwater (L76)
  sq_cp9: '0X-fV-1ir9c', // Sum of Subarray Minimum (L68)
  sq_cp10: '0X-fV-1ir9c', // Sum of subarray ranges (L68)
  sq_cp11: '0X-fV-1ir9c', // Asteroid Collisions (L68)
  sq_cp12: 'ysy1o-QEj3k', // Largest Rectangle in Histogram (L74)
  sq_cp13: 'ysy1o-QEj3k', // Maximal Rectangle (L74)
  sq_cp14: '0X-fV-1ir9c', // Remove K Digits (L68)
  sq_cp15: '01vBuZyMfqk', // Stock Span Problem (L70)
  sq_cp16: 'XwG5cozqfaM', // Sliding Window Maximum (L83)
  sq_cp17: 'OZPmEA_8FM8', // Celebrity Problem (L77)
  sq_cp18: 'GsY6y0iPaHw', // Implement LRU Cache (L78)
  sq_cp19: 'GsY6y0iPaHw', // Implement LFU Cache (L78)

  // Trees Explorer (tree_cp1 - tree_cp54)
  tree_cp1: 'eKJrXBCRuNQ', // Tree Intro (L85)
  tree_cp2: 'eKJrXBCRuNQ', // Intro to Trees (L85)
  tree_cp3: 'eKJrXBCRuNQ', // Representation C++ (L85)
  tree_cp4: 'eKJrXBCRuNQ', // Representation Java (L85)
  tree_cp5: 'eKJrXBCRuNQ', // BFS/DFS (L85)
  tree_cp6: 'eKJrXBCRuNQ', // Preorder Traversal (L85)
  tree_cp7: 'eKJrXBCRuNQ', // Inorder Traversal (L85)
  tree_cp8: 'eKJrXBCRuNQ', // Postorder Traversal (L85)
  tree_cp9: 'eKJrXBCRuNQ', // Level Order Traversal (L85)
  tree_cp10: 'eKJrXBCRuNQ', // Iterative Preorder (L85)
  tree_cp11: 'eKJrXBCRuNQ', // Iterative Inorder (L85)
  tree_cp12: 'eKJrXBCRuNQ', // Iterative Postorder 2 Stack (L85)
  tree_cp13: 'eKJrXBCRuNQ', // Iterative Postorder 1 Stack (L85)
  tree_cp14: 'eKJrXBCRuNQ', // Pre/In/Post in One (L85)
  tree_cp15: '7tzHzN_Ehus', // Height of Binary Tree (L86)
  tree_cp16: '7tzHzN_Ehus', // Check Balanced Tree (L86)
  tree_cp17: 'aPyDPImR5UM', // Diameter of Tree (L88)
  tree_cp18: '7tzHzN_Ehus', // Maximum Path Sum (L86)
  tree_cp19: 'tumW7jsjv68', // Identical Trees (L87)
  tree_cp20: 'eKJrXBCRuNQ', // Zig-Zag Traversal (L85)
  tree_cp21: 'eKJrXBCRuNQ', // Boundary Traversal (L85)
  tree_cp22: 'eKJrXBCRuNQ', // Vertical Order Traversal (L85)
  tree_cp23: 'FGr-syrhvOA', // Top View of Tree (L89)
  tree_cp24: 'FGr-syrhvOA', // Bottom View of Tree (L89)
  tree_cp25: 'FGr-syrhvOA', // Right/Left View of Tree (L89)
  tree_cp26: 'tumW7jsjv68', // Symmetrical Tree (L87)
  tree_cp27: 'AWJD__CfM6A', // Root to Node Path (L94)
  tree_cp28: 'oX5D0uKOMck', // Lowest Common Ancestor (L91)
  tree_cp29: 'rhz-csskg_A', // Maximum Width of Tree (L95)
  tree_cp30: 'TY6kEejJEM0', // Children Sum Property (L93)
  tree_cp31: 'ze4JO_ODl3w', // Nodes distance K (L90)
  tree_cp32: '7tzHzN_Ehus', // Burn Tree from Node (L86)
  tree_cp33: '7tzHzN_Ehus', // Count total nodes (L86)
  tree_cp34: 'eKJrXBCRuNQ', // Requirements to construct tree (L85)
  tree_cp35: '33b1M980cCA', // Construct from Pre/In (L92)
  tree_cp36: '33b1M980cCA', // Construct from Post/In (L92)
  tree_cp37: 'eKJrXBCRuNQ', // Serialize/Deserialize (L85)
  tree_cp38: 'PUfADhkq1LI', // Morris Traversal (L96)
  tree_cp39: 'dU2Z5HWSGM0', // Flatten Tree (L97)
  tree_cp40: 'RuF7dPfj27Q', // Introduction to BST (L98)
  tree_cp41: 'RuF7dPfj27Q', // Search in BST (L98)
  tree_cp42: 'RuF7dPfj27Q', // Ceil in BST (L98)
  tree_cp43: 'RuF7dPfj27Q', // Floor in BST (L98)
  tree_cp44: 'RuF7dPfj27Q', // Insert Node in BST (L98)
  tree_cp45: 'RuF7dPfj27Q', // Delete Node in BST (L98)
  tree_cp46: 'Kq4BbvIhj44', // K-th Smallest/Largest in BST (L102)
  tree_cp47: 'dSBcCynP1nA', // Validate BST (L100)
  tree_cp48: 'ORxkZ12FrU4', // LCA in BST (L103)
  tree_cp49: '-n5Ur1wE5Jc', // Construct BST Pre (L104)
  tree_cp50: 'IHNkql1tAnk', // Inorder Pre/Successor (L110)
  tree_cp51: 'dS1bKglre3A', // BST Iterator (L109)
  tree_cp52: 'RuF7dPfj27Q', // Two Sum in BST (L98)
  tree_cp53: '0KGzfij_SCk', // Recover BST (L106)
  tree_cp54: 'Pr-HFxp7npk', // Largest BST in BT (L107)

  // Graph Explorer (graph_cp1 - graph_cp56)
  graph_cp1: 'RpgyCJBbl5E', // Intro to Graph (L111)
  graph_cp2: 'RpgyCJBbl5E', // Representation C++ (L111)
  graph_cp3: 'RpgyCJBbl5E', // Representation Java (L111)
  graph_cp4: 'RpgyCJBbl5E', // Connected Components (L111)
  graph_cp5: 'scQITTLgFJo', // BFS (L112)
  graph_cp6: '3czYbhac160', // DFS (L113)
  graph_cp7: 'J1yCPIP-K8s', // Number of Provinces (L130)
  graph_cp8: 'AME6baBpswY', // Number of Islands (L116)
  graph_cp9: 'JI_e2RzARbM', // Flood Fill Algorithm (L122)
  graph_cp10: 'RmXo5SWkhCs', // Rotten Oranges (L117)
  graph_cp11: 'MIjOkApZ39g', // Cycle Undirected BFS (L115)
  graph_cp12: 'OZClCpPQDR4', // Cycle Undirected DFS (L114)
  graph_cp13: 'scQITTLgFJo', // Distance of nearest cell (L112)
  graph_cp14: '3czYbhac160', // Surrounded Regions (L113)
  graph_cp15: 'scQITTLgFJo', // Number of Enclaves (L112)
  graph_cp16: 'AME6baBpswY', // Number of Distinct Islands (L116)
  graph_cp17: 'scQITTLgFJo', // Bipartite BFS (L112)
  graph_cp18: '3czYbhac160', // Bipartite DFS (L113)
  graph_cp19: 'AcppN5XFt24', // Cycle Directed DFS (L118)
  graph_cp20: '0WIINUY12Yg', // Eventual Safe States DFS (L119)
  graph_cp21: '0WIINUY12Yg', // Topological Sort DFS (L119)
  graph_cp22: 'BnQpaTZg6Sc', // Kahn's Algorithm BFS (L123)
  graph_cp23: 'BnQpaTZg6Sc', // Cycle Directed BFS (L123)
  graph_cp24: '37cJ38HadM4', // Course Schedule (L120)
  graph_cp25: 'BnQpaTZg6Sc', // Eventual Safe States BFS (L123)
  graph_cp26: 'BnQpaTZg6Sc', // Alien Dictionary (L123)
  graph_cp27: '0WIINUY12Yg', // Shortest Path DAG (L119)
  graph_cp28: 'scQITTLgFJo', // Shortest Path Undirected Unit (L112)
  graph_cp29: 'scQITTLgFJo', // Word Ladder I (L112)
  graph_cp30: 'scQITTLgFJo', // Word Ladder II (L112)
  graph_cp31: 'scQITTLgFJo', // Word Ladder II Leetcode (L112)
  graph_cp32: '8gYBHjtjWBI', // Dijkstra PQ (L124)
  graph_cp33: '8gYBHjtjWBI', // Dijkstra Set (L124)
  graph_cp34: '8gYBHjtjWBI', // Dijkstra Complexity (L124)
  graph_cp35: '8gYBHjtjWBI', // Print Shortest Path (L124)
  graph_cp36: '8gYBHjtjWBI', // Shortest Path Binary Maze (L124)
  graph_cp37: '8gYBHjtjWBI', // Path Min Effort (L124)
  graph_cp38: 'CLmykzpeCCs', // Cheapest Flights (L132)
  graph_cp39: '8gYBHjtjWBI', // Min Multiplications (L124)
  graph_cp40: '8gYBHjtjWBI', // Number of Ways (L124)
  graph_cp41: '3rFHlbJ7qKc', // Bellman Ford (L125)
  graph_cp42: 'iZBXd-vjHUA', // Floyd Warshall (L136)
  graph_cp43: 'iZBXd-vjHUA', // City Smallest Threshold (L136)
  graph_cp44: 'Sflh1z6cIMk', // MST Theory (L127)
  graph_cp45: 'Sflh1z6cIMk', // Prim's Algorithm (L127)
  graph_cp46: 'nnrjWxWMo3E', // Disjoint Set (L128)
  graph_cp47: 'inoM6jwj1CA', // Kruskal's Algorithm (L129)
  graph_cp48: 'J1yCPIP-K8s', // Provinces DSU (L130)
  graph_cp49: 'nnrjWxWMo3E', // Network Connected DSU (L128)
  graph_cp50: 'nnrjWxWMo3E', // Accounts Merge DSU (L128)
  graph_cp51: 'nnrjWxWMo3E', // Islands II Online DSU (L128)
  graph_cp52: 'nnrjWxWMo3E', // Making Large Island DSU (L128)
  graph_cp53: 'nnrjWxWMo3E', // Stones Removed DSU (L128)
  graph_cp54: 'lqY8TE0P1S8', // Kosaraju's Algorithm (L135)
  graph_cp55: '6h1SucBNxgc', // Bridges Tarjan (L133)
  graph_cp56: 'cn7pov3BEmg', // Articulation Point (L134)
};

export const getCheckpointContent = (checkpointId, lang = 'cpp', dsaCourse = 'default') => {
  let content = null;
  if (checkpointId && checkpointId.startsWith('sheet_cp')) {
    content = getDsaSheetCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('arr_cp')) {
    content = getArraysCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('hash_cp')) {
    content = getHashingCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('rec_cp')) {
    content = getRecursionCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('ll_cp')) {
    content = getLinkedListCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('sq_cp')) {
    content = getStackQueueCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('tree_cp')) {
    content = getTreesCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('graph_cp')) {
    content = getGraphCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('dp_cp')) {
    content = getDPCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('greedy_cp')) {
    content = getGreedyCheckpointContent(checkpointId, lang);
  } else if (checkpointId && checkpointId.startsWith('oops_cp')) {
    content = getOopsCheckpointContent(checkpointId, lang);
  }

  if (content) {
    if ((dsaCourse === 'default' || dsaCourse === 'love-babbar') && (lang === 'cpp' || lang === 'c++')) {
      const babbarVideoId = babbarCheckpointVideos[checkpointId];
      if (babbarVideoId) {
        content.videoEmbedUrl = `https://www.youtube.com/embed/${babbarVideoId}?list=PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA&rel=0&modestbranding=1`;
      }
    }
    const problem = sheet.problems.find(row => row.id === 'a2z-' + sheetCheckpoint[checkpointId]);
    if (problem) {
      const spec = methodSpec(problem,lang);
      return { ...content, challengeTitle:problem.title, step:problem.step, sheetId:problem.id, functionName:spec.method, editorBoilerplate:spec.starter,
        testCases:samples[problem.id], challengeDescription:problem.id === 'a2z-29'
          ? 'Given an integer array nums, find the contiguous subarray with the largest sum and return its sum.'
          : content.functionName === 'solve' ? problem.title : content.challengeDescription,
        constraints: content.functionName === 'solve' ? '' : content.constraints };
    }
    // Video-only checkpoints carry a dummy solve() returning 1. Never judge it.
    if (content.functionName === 'solve' && content.challengeTitle === 'Implement Concept') {
      return { ...content, functionName:null, testCases:[], editorBoilerplate:'' };
    }
    return { ...content, editorBoilerplate:cleanStarter(content.editorBoilerplate) };
  }
  const language = (lang || 'cpp').toLowerCase();



  // â”€â”€â”€ THE 3 CHECKPOINTS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Each checkpoint has ONE unique video + ONE coding challenge
  // Videos are NEVER repeated across checkpoints
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const checkpoints = {

    // â”€â”€â”€ CHECKPOINT 1 â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // VIDEO: https://www.youtube.com/watch?v=EAR7De6Goz4&t=4s
    // TOPIC: Intro to Programming â€” first program, basic output, syntax
    // CHALLENGE: Very basic â†’ print, I/O, simple output
    // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    cp1: {
      title: 'Intro to Programming',
      subtitle: 'Your first program â€” syntax, output, and the Hello World ritual.',
      videoEmbedUrl: 'https://www.youtube.com/embed/EAR7De6Goz4?list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz&start=4&rel=0&modestbranding=1',
      challenges: {
        cpp: {
          title: 'Print Your Name',
          desc: `You just watched how to set up a program and write your first line of code.\n\nNow it's your turn!\n\nWrite a function called greetCoder() that returns the string "I am a Coder!" exactly as shown.\n\nðŸŽ¯ Think of this as writing your first real program. Make the compiler smile.`,
          functionName: 'greetCoder',
          constraints: 'None â€” just return the exact string.',
          testCases: [
            { input: '', expected: 'I am a Coder!' }
          ],
          hints: [
            'Return the string exactly â€” check capitalization and punctuation.',
            'In C++, a string function needs #include <string> and return type string.',
            'The function takes no parameters â€” just return the fixed string.'
          ],
          bp: `#include <string>\nusing namespace std;\n\nstring greetCoder() {\n    // Your first line of code!\n    // Return the string: "I am a Coder!"\n    \n}`,
          sol: `string greetCoder() { return "I am a Coder!"; }`
        },
        java: {
          title: 'Print Your Name',
          desc: `You just watched how to set up a Java program.\n\nNow write a function greetCoder() that returns "I am a Coder!"\n\nðŸŽ¯ This is your first Java function. Make the JVM happy!`,
          functionName: 'greetCoder',
          constraints: 'None',
          testCases: [{ input: '', expected: 'I am a Coder!' }],
          hints: ['Return the string exactly as shown.', 'The return type is String.'],
          bp: `public class Solution {\n    public static String greetCoder() {\n        // Return: "I am a Coder!"\n        return "";\n    }\n}`,
          sol: `public static String greetCoder() { return "I am a Coder!"; }`
        },
        python: {
          title: 'Print Your Name',
          desc: `You just saw your first Python program.\n\nWrite a function greet_coder() that returns "I am a Coder!"\n\nðŸŽ¯ Clean, simple, powerful â€” that's Python!`,
          functionName: 'greet_coder',
          constraints: 'None',
          testCases: [{ input: '', expected: 'I am a Coder!' }],
          hints: ['Use return to send back a value.', 'String is in double quotes.'],
          bp: `def greet_coder() -> str:\n    # Return: "I am a Coder!"\n    pass`,
          sol: `def greet_coder():\n    return "I am a Coder!"`
        },
        javascript: {
          title: 'Print Your Name',
          desc: `You just learned your first JavaScript syntax!\n\nWrite a function greetCoder() that returns "I am a Coder!"\n\nðŸŽ¯ The browser is your playground. Let's code!`,
          functionName: 'greetCoder',
          constraints: 'None',
          testCases: [{ input: '', expected: 'I am a Coder!' }],
          hints: ['Use the return keyword.', 'Strings can use single or double quotes.'],
          bp: `function greetCoder() {\n    // Return: "I am a Coder!"\n    \n}`,
          sol: `function greetCoder() { return "I am a Coder!"; }`
        }
      }
    },

    // â”€â”€â”€ CHECKPOINT 2 â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // VIDEO: https://www.youtube.com/watch?v=FPu9Uld7W-E&list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz&index=4
    // TOPIC: Variables, Data Types, Conditions â€” store data and make decisions
    // CHALLENGE: Beginner logic â†’ variables, conditions, if-else
    // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    cp2: {
      title: 'Variables & Conditions',
      subtitle: 'Store data in variables, compare values, make your code decide.',
      videoEmbedUrl: 'https://www.youtube.com/embed/FPu9Uld7W-E?rel=0&modestbranding=1',
      challenges: {
        cpp: {
          title: 'Even or Odd?',
          desc: `You just learned variables, data types, and if-else conditions.\n\nNow apply that knowledge!\n\nWrite a function checkEvenOdd(n) that:\nâ€¢ Returns "Even" if n is divisible by 2\nâ€¢ Returns "Odd" if n is not divisible by 2\n\nðŸŽ¯ Use the modulo operator % â€” if n % 2 equals 0, the number is Even.`,
          functionName: 'checkEvenOdd',
          constraints: '-10^5 <= n <= 10^5',
          testCases: [
            { input: '4', expected: 'Even' },
            { input: '7', expected: 'Odd' },
            { input: '0', expected: 'Even' }
          ],
          hints: [
            'Use the % (modulo) operator: n % 2 gives the remainder when n is divided by 2.',
            'If the remainder is 0, the number is Even. Otherwise it is Odd.',
            'Use an if-else statement to return the correct string.'
          ],
          bp: `#include <string>\nusing namespace std;\n\nstring checkEvenOdd(int n) {\n    // Use % to check divisibility\n    // Return "Even" or "Odd"\n    \n}`,
          sol: `string checkEvenOdd(int n) { return n % 2 == 0 ? "Even" : "Odd"; }`
        },
        java: {
          title: 'Even or Odd?',
          desc: `You learned about variables and conditions in Java.\n\nWrite a function checkEvenOdd(n) that returns "Even" if n % 2 == 0, else returns "Odd".\n\nðŸŽ¯ Use an if-else statement â€” the core of decision making!`,
          functionName: 'checkEvenOdd',
          constraints: '-10^5 <= n <= 10^5',
          testCases: [
            { input: '4', expected: 'Even' },
            { input: '7', expected: 'Odd' },
            { input: '0', expected: 'Even' }
          ],
          hints: ['n % 2 == 0 means Even.', 'Use if-else to return "Even" or "Odd".'],
          bp: `public class Solution {\n    public static String checkEvenOdd(int n) {\n        // Check if even or odd\n        return "";\n    }\n}`,
          sol: `public static String checkEvenOdd(int n) { return n % 2 == 0 ? "Even" : "Odd"; }`
        },
        python: {
          title: 'Even or Odd?',
          desc: `Great â€” you now know Python variables and conditions!\n\nWrite check_even_odd(n) that returns "Even" or "Odd".\n\nðŸŽ¯ Python's if-else is clean and readable â€” enjoy!`,
          functionName: 'check_even_odd',
          constraints: '-10^5 <= n <= 10^5',
          testCases: [
            { input: '4', expected: 'Even' },
            { input: '7', expected: 'Odd' },
            { input: '0', expected: 'Even' }
          ],
          hints: ['n % 2 == 0 â†’ Even.', 'Use a simple if-else.'],
          bp: `def check_even_odd(n: int) -> str:\n    # Return "Even" or "Odd"\n    pass`,
          sol: `def check_even_odd(n):\n    return "Even" if n % 2 == 0 else "Odd"`
        },
        javascript: {
          title: 'Even or Odd?',
          desc: `You now understand variables and conditionals in JavaScript!\n\nWrite checkEvenOdd(n) that returns "Even" or "Odd".\n\nðŸŽ¯ Use ternary operator or if-else â€” your choice!`,
          functionName: 'checkEvenOdd',
          constraints: '-10^5 <= n <= 10^5',
          testCases: [
            { input: '4', expected: 'Even' },
            { input: '7', expected: 'Odd' },
            { input: '0', expected: 'Even' }
          ],
          hints: ['n % 2 === 0 â†’ Even.', 'Return strings "Even" or "Odd".'],
          bp: `function checkEvenOdd(n) {\n    // Return "Even" or "Odd"\n    \n}`,
          sol: `function checkEvenOdd(n) { return n % 2 === 0 ? "Even" : "Odd"; }`
        }
      }
    },

    // â”€â”€â”€ CHECKPOINT 3 â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    // VIDEO: https://www.youtube.com/watch?v=tNm_NNSB3_w&list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz&index=5
    // TOPIC: Loops, Patterns, Iteration â€” repeat actions and build logic
    // CHALLENGE: Stronger logic â†’ loops, accumulation, iteration
    // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    cp3: {
      title: 'Loops & Logic Building',
      subtitle: 'Make your code repeat, accumulate, and iterate â€” the real power of programming.',
      videoEmbedUrl: 'https://www.youtube.com/embed/tNm_NNSB3_w?rel=0&modestbranding=1',
      challenges: {
        cpp: {
          title: 'Sum from 1 to N',
          desc: `You just learned about loops â€” the engine that makes code repeat!\n\nNow put that power to work:\n\nWrite a function sumToN(n) that calculates the sum of all integers from 1 to n.\n\nExample: sumToN(5) = 1 + 2 + 3 + 4 + 5 = 15\n\nðŸŽ¯ Use a for loop. Start at 1, go up to n, and keep adding to a running total.`,
          functionName: 'sumToN',
          constraints: '1 <= n <= 10000',
          testCases: [
            { input: '5', expected: '15' },
            { input: '10', expected: '55' },
            { input: '100', expected: '5050' }
          ],
          hints: [
            'Create a variable called sum and set it to 0.',
            'Use a for loop: for(int i = 1; i <= n; i++)',
            'Inside the loop, add i to sum each iteration.',
            'After the loop, return sum.'
          ],
          bp: `int sumToN(int n) {\n    // Build a loop from 1 to n\n    // Keep adding each number to a total\n    // Return the total\n    \n}`,
          sol: `int sumToN(int n) { int s = 0; for(int i = 1; i <= n; i++) s += i; return s; }`
        },
        java: {
          title: 'Sum from 1 to N',
          desc: `Loops are your superpower!\n\nWrite sumToN(n) that returns 1+2+3+...+n.\n\nExample: sumToN(5) = 15\n\nðŸŽ¯ Use a for loop and a running total variable.`,
          functionName: 'sumToN',
          constraints: '1 <= n <= 10000',
          testCases: [
            { input: '5', expected: '15' },
            { input: '10', expected: '55' },
            { input: '100', expected: '5050' }
          ],
          hints: ['int sum = 0; then loop from 1 to n.', 'sum += i inside the loop.', 'return sum at the end.'],
          bp: `public class Solution {\n    public static int sumToN(int n) {\n        // Loop from 1 to n, accumulate sum\n        return 0;\n    }\n}`,
          sol: `public static int sumToN(int n) { int s = 0; for(int i = 1; i <= n; i++) s += i; return s; }`
        },
        python: {
          title: 'Sum from 1 to N',
          desc: `You now know Python loops!\n\nWrite sum_to_n(n) that returns the sum of 1 through n.\n\nExample: sum_to_n(5) = 15\n\nðŸŽ¯ Use a for loop or Python's built-in sum/range.`,
          functionName: 'sum_to_n',
          constraints: '1 <= n <= 10000',
          testCases: [
            { input: '5', expected: '15' },
            { input: '10', expected: '55' },
            { input: '100', expected: '5050' }
          ],
          hints: ['Use range(1, n+1) in a for loop.', 'Or use sum(range(1, n+1)) directly.'],
          bp: `def sum_to_n(n: int) -> int:\n    # Sum all integers from 1 to n\n    pass`,
          sol: `def sum_to_n(n):\n    return sum(range(1, n + 1))`
        },
        javascript: {
          title: 'Sum from 1 to N',
          desc: `JavaScript loops are your new tool!\n\nWrite sumToN(n) that returns 1+2+...+n.\n\nExample: sumToN(5) = 15\n\nðŸŽ¯ Use a for loop and a counter variable.`,
          desc: `JavaScript loops are your new tool!\n\nWrite sumToN(n) that returns 1+2+...+n.\n\nExample: sumToN(5) = 15\n\n🎯 Use a for loop and a counter variable.`,
          functionName: 'sumToN',
          constraints: '1 <= n <= 10000',
          testCases: [
            { input: '5', expected: '15' },
            { input: '10', expected: '55' },
            { input: '100', expected: '5050' }
          ],
          hints: ['let sum = 0; then loop i from 1 to n.', 'sum += i inside the loop.', 'return sum.'],
          bp: `function sumToN(n) {\n    // Loop and accumulate\n    \n}`,
          sol: `function sumToN(n) { let s = 0; for(let i = 1; i <= n; i++) s += i; return s; }`
        }
      }
    },
    cp4: {
      title: 'STL & Collections',
      subtitle: 'Learn vectors, lists, sets, maps, and dynamic containers.',
      videoEmbedUrl: 'https://www.youtube.com/embed/RRVYpIET_RU?rel=0&modestbranding=1',
      challenges: {
        cpp: {
          title: 'Collection Sum',
          desc: `Standard Template Library (STL) allows you to use dynamic containers like vector instead of raw arrays.\n\nWrite a function sumOfCollection(vec) that returns the sum of all elements in a C++ vector.`,
          functionName: 'sumOfCollection',
          constraints: '1 <= vec.size() <= 10^4',
          testCases: [
            { input: '[1, 2, 3, 4, 5]', expected: '15' },
            { input: '[10, -2, 5]', expected: '13' }
          ],
          hints: [
            'Use a range-based for loop: for(int x : vec)',
            'Or use std::accumulate(vec.begin(), vec.end(), 0).'
          ],
          bp: `#include <vector>\nusing namespace std;\n\nint sumOfCollection(vector<int>& vec) {\n    // Accumulate sum of vector elements\n    \n}`,
          sol: `int sumOfCollection(vector<int>& vec) {\n    int sum = 0;\n    for(int x : vec) sum += x;\n    return sum;\n}`
        },
        java: {
          title: 'Collection Sum',
          desc: `In Java, the Collections Framework provides dynamic lists like List and ArrayList.\n\nWrite a function sumOfCollection(list) that returns the sum of all elements in a List.`,
          functionName: 'sumOfCollection',
          constraints: '1 <= list.size() <= 10^4',
          testCases: [
            { input: 'java.util.Arrays.asList(1, 2, 3, 4, 5)', expected: '15' },
            { input: 'java.util.Arrays.asList(10, -2, 5)', expected: '13' }
          ],
          hints: [
            'Use a standard enhanced for-loop: for(int x : list)',
            'Accumulate the values and return.'
          ],
          bp: `import java.util.List;\n\npublic class Solution {\n    public static int sumOfCollection(List<Integer> list) {\n        // Sum the list elements\n        return 0;\n    }\n}`,
          sol: `public static int sumOfCollection(List<Integer> list) {\n    int sum = 0;\n    for(int x : list) sum += x;\n    return sum;\n}`
        },
        python: {
          title: 'Collection Sum',
          desc: `Python has built-in lists which act as dynamic collections.\n\nWrite a function sum_of_collection(lst) that returns the sum of all elements in the list.`,
          functionName: 'sum_of_collection',
          constraints: '1 <= len(lst) <= 10^4',
          testCases: [
            { input: '[1, 2, 3, 4, 5]', expected: '15' },
            { input: '[10, -2, 5]', expected: '13' }
          ],
          hints: [
            'You can use the built-in sum() function directly.',
            'Or iterate through the list and sum elements.'
          ],
          bp: `def sum_of_collection(lst: list) -> int:\n    # Return the sum of list elements\n    pass`,
          sol: `def sum_of_collection(lst):\n    return sum(lst)`
        },
        javascript: {
          title: 'Collection Sum',
          desc: `In JavaScript, arrays are dynamic collections by default.\n\nWrite a function sumOfCollection(arr) that returns the sum of all elements in the array.`,
          functionName: 'sumOfCollection',
          constraints: '1 <= arr.length <= 10^4',
          testCases: [
            { input: '[1, 2, 3, 4, 5]', expected: '15' },
            { input: '[10, -2, 5]', expected: '13' }
          ],
          hints: [
            'Iterate using a for...of loop.',
            'Or use the reduce() method.'
          ],
          bp: `function sumOfCollection(arr) {\n    // Return the sum of array elements\n    \n}`,
          sol: `function sumOfCollection(arr) {\n    return arr.reduce((acc, curr) => acc + curr, 0);\n}`
        }
      }
    }
  };

  const cp = checkpoints[checkpointId];
  if (!cp) return null;

  // Pick language-specific challenge (fallback to cpp)
  const langChallenge = cp.challenges[language] || cp.challenges.cpp;
  const isLastCheckpoint = checkpointId === 'cp4';

  let videoEmbedUrl = cp.videoEmbedUrl;
  if ((dsaCourse === 'default' || dsaCourse === 'love-babbar') && (lang === 'cpp' || lang === 'c++')) {
    const babbarVideoId = babbarCheckpointVideos[checkpointId];
    if (babbarVideoId) {
      videoEmbedUrl = `https://www.youtube.com/embed/${babbarVideoId}?list=PLDzeHZWIZsTryvtXdMr6rPh4IDexB5NIA&rel=0&modestbranding=1`;
    }
  }

  return {
    title: cp.title,
    subtitle: cp.subtitle,
    // Each checkpoint has its own unique embed URL â€” NEVER repeated
    videoEmbedUrl,
    challengeTitle: langChallenge.title,
    challengeDescription: langChallenge.desc,
    approach: langChallenge.approach || '',
    code: langChallenge.sol || '',
    editorBoilerplate: cleanStarter(langChallenge.bp),
    testCases: langChallenge.testCases,
    functionName: langChallenge.functionName,
    hints: langChallenge.hints,
    constraints: langChallenge.constraints,
    hasVideo: true,
    isLastCheckpoint
  };
};
