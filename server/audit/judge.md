# CareerForge judge audit

- publicSuitesCrossChecked — 169
- records — 705
- repairs — 168
- withoutHidden — 529
- publicComparisonChecks — 2562
- liveProbes — 15
- sheetWithoutHidden — 229
- missingConstraints — 16
- publicReferenceDisagreements — 0
- Verified — 0
- Partially Verified — 405
- Failed Validation — 0
- Pending Validation — 300

Records are keyed by source identity. Mapped checkpoints and contest entries share sheet IDs. Cross-source duplicates and video-only records require manual review. Partial means structural checks only unless live evidence is listed. Null means unknown. Edge tags describe public inputs. Sheet memory limits refer to native stress cases.

## Queue evidence

OnlineCompiler with isolated queue storage. Visible figures are submission response fields. Elapsed milliseconds include queue and network overhead. Private timings and peak memory are unavailable here. A matching plan fingerprint allows a recorded run to be reused. Provider changes require fresh runs.

| Probe | Verdict | Passed | Visible runtime | Visible memory | Elapsed ms |
|---|---|---|---|---|---|
a2z-946/C++/compilation | CE | 0/12 | 0.000s | 0 KB | 1504
a2z-946/C++/exception | RTE | 0/12 | 0.025s | 6952 KB | 1144
a2z-946/C++/wrongType | CE | 0/12 | 0.000s | 0 KB | 1006
a2z-946/C++/malformed | WA | 0/12 | 0.032s | 7380 KB | 1285
a2z-946/C++/infinite | TLE | 0/12 | 2.021s | 0 KB | 3202
a2z-946/C++/optimized | AC | 12/12 | 0.233s | 7376 KB | 12970
a2z-946/C++/alternative | AC | 12/12 | 0.215s | 7224 KB | 12091
a2z-946/C++/incorrect | WA | 0/12 | 0.026s | 6632 KB | 1256
a2z-946/C++/exchange | TLE | 8/12 | 0.176s | 7628 KB | 12730
a2z-946/C++/bubble | TLE | 8/12 | 0.175s | 7764 KB | 12261
a2z-946/C++/selection | TLE | 8/12 | 0.195s | 7752 KB | 18833
a2z-946/C++/poorPivot | AC | 12/12 | 0.215s | 7704 KB | 14355
a2z-946/Java/alternative | AC | 12/12 | 5.175s | 243876 KB | 14113
a2z-946/Python/alternative | AC | 12/12 | 0.434s | 17508 KB | 7161
a2z-946/JavaScript/alternative | AC | 12/12 | 0.448s | 132396 KB | 6619

Quick Sorting and Heap Sort use four 100,000-element cases. The compact transport uses only 26 distinct values. This limits pivot diversity. A passing last-pivot implementation does not establish a worst-case bound.

## Remaining work

Review missing oracles, statement constraints, output equivalence and driver compatibility. Calibrate limits in the provider before qualification. Public fixtures and driver generation alone cannot establish correctness.

| ID | Problem | Public / hidden | Status | Findings |
|---|---|---|---|---|
a2z-401 | Pattern 1 | 5 / 1 | Partially Verified | No native stress suite
a2z-412 | Pattern 2 | 5 / 1 | Partially Verified | No native stress suite
a2z-416 | Pattern 3 | 5 / 1 | Partially Verified | No native stress suite
a2z-417 | Pattern 4 | 5 / 1 | Partially Verified | No native stress suite
a2z-418 | Pattern 5 | 5 / 1 | Partially Verified | No native stress suite
a2z-419 | Pattern 6 | 5 / 1 | Partially Verified | No native stress suite
a2z-420 | Pattern 7 | 5 / 1 | Partially Verified | No native stress suite
a2z-421 | Pattern 8 | 5 / 1 | Partially Verified | No native stress suite
a2z-422 | Pattern 9 | 5 / 1 | Partially Verified | No native stress suite
a2z-402 | Pattern 10 | 5 / 1 | Partially Verified | No native stress suite
a2z-403 | Pattern 11 | 5 / 1 | Partially Verified | No native stress suite
a2z-404 | Pattern 12 | 5 / 1 | Partially Verified | No native stress suite
a2z-405 | Pattern 13 | 5 / 1 | Partially Verified | No native stress suite
a2z-406 | Pattern 14 | 5 / 1 | Partially Verified | No native stress suite
a2z-407 | Pattern 15 | 5 / 1 | Partially Verified | No native stress suite
a2z-408 | Pattern 16 | 5 / 1 | Partially Verified | No native stress suite
a2z-409 | Pattern 17 | 5 / 1 | Partially Verified | No native stress suite
a2z-410 | Pattern 18 | 5 / 1 | Partially Verified | No native stress suite
a2z-411 | Pattern 19 | 5 / 1 | Partially Verified | No native stress suite
a2z-413 | Pattern 20 | 5 / 1 | Partially Verified | No native stress suite
a2z-414 | Pattern 21 | 5 / 1 | Partially Verified | No native stress suite
a2z-415 | Pattern 22 | 5 / 1 | Partially Verified | No native stress suite
a2z-367 | Count all Digits of a Number | 7 / 1 | Partially Verified | No native stress suite
a2z-368 | Count number of odd digits in a number | 7 / 1 | Partially Verified | No native stress suite
a2z-376 | Reverse a number | 7 / 1 | Partially Verified | No native stress suite
a2z-374 | Palindrome Number | 7 / 2 | Partially Verified | No native stress suite
a2z-375 | Return the Largest Digit in a Number | 7 / 1 | Partially Verified | No native stress suite
a2z-371 | Factorial of a given number | 5 / 1 | Partially Verified | No native stress suite
a2z-366 | Check if the Number is Armstrong | 7 / 1 | Partially Verified | No native stress suite
a2z-364 | Check for Perfect Number | 7 / 1 | Partially Verified | No native stress suite
a2z-365 | Check for Prime Number | 7 / 2 | Partially Verified | No native stress suite
a2z-369 | Count of Prime Numbers till N | 6 / 1 | Partially Verified | No native stress suite
a2z-372 | GCD of Two Numbers | 7 / 2 | Partially Verified | No native stress suite
a2z-373 | LCM of two numbers | 7 / 1 | Partially Verified | No native stress suite
a2z-370 | Divisors of a Number | 6 / 2 | Partially Verified | No native stress suite
a2z-343 | Sum of Array Elements | 7 / 1 | Partially Verified | No native stress suite
a2z-341 | Count of odd numbers in Array | 7 / 1 | Partially Verified | No native stress suite
a2z-340 | Check if the Array is Sorted I | 7 / 1 | Partially Verified | No native stress suite
a2z-342 | Reverse an array | 7 / 1 | Partially Verified | No native stress suite
a2z-344 | Highest Occurring Element in an Array | 7 / 2 | Partially Verified | No native stress suite
a2z-345 | Second Highest Occurring Element | 7 / 2 | Partially Verified | No native stress suite
a2z-346 | Sum of Highest and Lowest Frequency | 7 / 2 | Partially Verified | No native stress suite
a2z-397 | Reverse a String II | 8 / 1 | Partially Verified | No native stress suite
a2z-396 | Palindrome Check | 8 / 2 | Partially Verified | No native stress suite
a2z-394 | Largest Odd Number in a String | 7 / 2 | Partially Verified | No native stress suite
a2z-395 | Longest Common Prefix | 6 / 1 | Partially Verified | No native stress suite
a2z-393 | Isomorphic Strings | 6 / 2 | Partially Verified | No native stress suite
a2z-398 | Rotate String | 6 / 1 | Partially Verified | No native stress suite
a2z-400 | Valid Anagram | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-399 | Sort Characters by Frequency | 8 / 1 | Partially Verified | No native stress suite
a2z-386 | Sum of First N Numbers | 5 / 1 | Partially Verified | No native stress suite
a2z-380 | Factorial of a Given Number | 5 / 2 | Partially Verified | No native stress suite
a2z-384 | Sum of Array Elements II | 6 / 1 | Partially Verified | No native stress suite
a2z-383 | Reverse a String I | 8 / 1 | Partially Verified | No native stress suite
a2z-378 | Check if String is Palindrome or Not | 8 / 2 | Partially Verified | No native stress suite
a2z-377 | Check if a Number is Prime or Not | 7 / 2 | Partially Verified | No native stress suite
a2z-382 | Reverse an array 2 | 6 / 1 | Partially Verified | No native stress suite
a2z-379 | Check if the Array is Sorted II | 6 / 1 | Partially Verified | No native stress suite
a2z-385 | Sum of Digits in a Given Number | 7 / 1 | Partially Verified | No native stress suite
a2z-381 | Fibonacci Number | 7 / 2 | Partially Verified | No native stress suite
a2z-947 | Selection Sort | 8 / 2 | Partially Verified | No native stress suite
a2z-943 | Bubble Sort | 8 / 2 | Partially Verified | No native stress suite
a2z-944 | Insertion Sorting | 8 / 2 | Partially Verified | No native stress suite
a2z-945 | Merge Sorting | 8 / 5 | Partially Verified | 
a2z-946 | Quick Sorting | 8 / 4 | Partially Verified | poorPivot passed within limits
a2z-41 | Linear Search | 6 / 1 | Partially Verified | No native stress suite
a2z-38 | Largest Element | 6 / 2 | Partially Verified | No native stress suite
a2z-43 | Second Largest Element | 6 / 2 | Partially Verified | No native stress suite
a2z-42 | Maximum Consecutive Ones | 6 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-40 | Left Rotate Array by One | 6 / 1 | Partially Verified | No native stress suite
a2z-39 | Left Rotate Array by K Places | 5 / 1 | Partially Verified | No native stress suite
a2z-46 | Move Zeros to End | 6 / 1 | Partially Verified | No native stress suite
a2z-47 | Remove duplicates from sorted array | 6 / 1 | Partially Verified | No native stress suite
a2z-44 | Find missing number | 6 / 1 | Partially Verified | No native stress suite
a2z-48 | Union of two sorted arrays | 6 / 1 | Partially Verified | No native stress suite
a2z-45 | Intersection of two sorted arrays | 7 / 1 | Partially Verified | No native stress suite
a2z-22 | Majority Element-I | 6 / 1 | Partially Verified | No native stress suite
a2z-30 | Leaders in an Array | 6 / 1 | Partially Verified | No native stress suite
a2z-34 | Rearrange array elements by sign | 6 / 1 | Partially Verified | No native stress suite
a2z-33 | Print the matrix in spiral manner | 6 / 2 | Partially Verified | No native stress suite
a2z-813 | Pascal's Triangle I | 6 / 1 | Partially Verified | No native stress suite
a2z-812 | Pascal's Triangle II | 6 / 2 | Partially Verified | No native stress suite
a2z-32 | Pascal's Triangle III | 5 / 2 | Partially Verified | No native stress suite
a2z-35 | Rotate matrix by 90 degrees | 5 / 1 | Partially Verified | No native stress suite
a2z-911 | Set Matrix Zeroes | 6 / 1 | Partially Verified | No native stress suite
a2z-37 | Two Sum | 6 / 1 | Partially Verified | No native stress suite
a2z-27 | 3 Sum | 6 / 1 | Partially Verified | No native stress suite
a2z-28 | 4 Sum | 6 / 1 | Partially Verified | No native stress suite
a2z-36 | Sort an array of 0's 1's and 2's | 6 / 1 | Partially Verified | No native stress suite
a2z-29 | Kadane's Algorithm | 6 / 2 | Partially Verified | Public answers need independent verification
a2z-31 | Next Permutation | 5 / 2 | Partially Verified | No native stress suite
a2z-23 | Majority Element-II | 6 / 2 | Partially Verified | No native stress suite
a2z-21 | Find the repeating and missing number | 6 / 1 | Partially Verified | No native stress suite
a2z-20 | Count Inversions | 6 / 1 | Partially Verified | No native stress suite
a2z-26 | Reverse Pairs | 9 / 1 | Partially Verified | No native stress suite
a2z-24 | Maximum Product Subarray in an Array | 6 / 2 | Partially Verified | No native stress suite
a2z-25 | Merge two sorted arrays without extra space | 6 / 1 | Partially Verified | No native stress suite
a2z-563 | Longest Consecutive Sequence in an Array | 6 / 1 | Partially Verified | No native stress suite
a2z-564 | Longest subarray with sum K | 6 / 1 | Partially Verified | No native stress suite
a2z-605 | Largest Subarray with Sum 0 | 6 / 1 | Partially Verified | No native stress suite
a2z-561 | Count subarrays with given sum | 6 / 1 | Partially Verified | No native stress suite
a2z-562 | Count subarrays with given xor K | 6 / 1 | Partially Verified | No native stress suite
a2z-81 | Search X in sorted array | 10 / 1 | Partially Verified | No native stress suite
a2z-80 | Lower Bound | 10 / 1 | Partially Verified | No native stress suite
a2z-82 | Upper Bound | 10 / 1 | Partially Verified | No native stress suite
a2z-89 | Search insert position | 10 / 1 | Partially Verified | No native stress suite
a2z-86 | Floor and Ceil in Sorted Array | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-85 | First and last occurrence | 11 / 1 | Partially Verified | No native stress suite
a2z-87 | Search in rotated sorted array-I | 10 / 2 | Partially Verified | No native stress suite
a2z-88 | Search in rotated sorted array-II | 12 / 1 | Partially Verified | No native stress suite
a2z-83 | Find minimum in Rotated Sorted Array | 7 / 1 | Partially Verified | No native stress suite
a2z-84 | Find out how many times the array is rotated | 7 / 1 | Partially Verified | No native stress suite
a2z-90 | Single element in sorted array | 6 / 1 | Partially Verified | No native stress suite
a2z-92 | Find square root of a number | 7 / 2 | Partially Verified | No native stress suite
a2z-91 | Find Nth root of a number | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-93 | Find the smallest divisor | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-94 | Koko eating bananas | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-95 | Minimum days to make M bouquets | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-161 | Capacity to Ship Packages Within D Days | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-600 | Kth Missing Positive Number | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-805 | Painter's Partition | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-73 | Aggressive Cows | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-74 | Book Allocation Problem | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-75 | Find peak element | 6 / 2 | Partially Verified | No native stress suite
a2z-77 | Median of 2 sorted arrays | 8 / 1 | Partially Verified | No native stress suite
a2z-76 | Kth element of 2 sorted arrays | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-78 | Minimize Max Distance to Gas Station | 6 / 2 | Partially Verified | No native stress suite
a2z-79 | Split array - largest sum | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-66 | Find row with maximum 1's | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-69 | Search in a 2D Matrix | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-68 | Search in 2D matrix - II | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-65 | Find Peak Element - II | 6 / 2 | Partially Verified | No native stress suite
a2z-67 | Matrix Median | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-877 | Pow(x,n) | 8 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-876 | Generate Parentheses | 5 / 1 | Partially Verified | Public answers need independent verification, No native stress suite
a2z-878 | Power Set | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-879 | Check if there exists a subsequence with sum K | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-880 | Count all subsequences with sum K | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-864 | Combination Sum | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-865 | Combination Sum II | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-867 | Subsets I | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-868 | Subsets II | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-866 | Combination Sum III | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-875 | Letter Combinations of a Phone Number | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-871 | Palindrome partitioning | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-874 | Word Search | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-870 | N Queen | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-872 | Rat in a Maze | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-869 | M Coloring Problem | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-873 | Sudoku Solver | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-624 | Traversal in Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-352 | Deletion of the head of LL | 7 / 1 | Partially Verified | No native stress suite
a2z-354 | Deletion of the tail of Linked List | 7 / 1 | Partially Verified | No native stress suite
a2z-353 | Deletion of the Kth element of Linked List | 9 / 1 | Partially Verified | No native stress suite
a2z-351 | Delete the element with value X | 8 / 1 | Partially Verified | No native stress suite
a2z-356 | Insertion at the head of Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-358 | Insertion at the tail of Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-357 | Insertion at the Kth position of Linked List | 11 / 1 | Partially Verified | No native stress suite
a2z-359 | Insertion before the value X in Linked List | 8 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-347 | Convert Array to Doubly Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-350 | Delete Tail of Doubly Linked List | 7 / 1 | Partially Verified | No native stress suite
a2z-349 | Delete Kth Element of Doubly Linked List | 9 / 1 | Partially Verified | No native stress suite
a2z-363 | Removing given node in Doubly Linked List | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-361 | Insert node before head in Doubly Linked List | 7 / 1 | Partially Verified | No native stress suite
a2z-362 | Insert node before tail in Doubly Linked List | 7 / 1 | Partially Verified | No native stress suite
a2z-360 | Insert node before (kth node) in Doubly Linked List | 9 / 1 | Partially Verified | No native stress suite
a2z-355 | Insert before given node in Doubly Linked List | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-625 | Add two numbers in Linked List | 8 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-628 | Segregate odd and even nodes in Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-629 | Sort a Linked List of 0's 1's and 2's | 8 / 1 | Partially Verified | No native stress suite
a2z-626 | Remove Nth node from the back of the LL | 9 / 1 | Partially Verified | No native stress suite
a2z-627 | Reverse a LL | 8 / 1 | Partially Verified | No native stress suite
a2z-617 | Add one to a number represented by LL | 8 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-448 | Find Middle of Linked List | 8 / 1 | Partially Verified | No native stress suite
a2z-619 | Delete the middle node in LL | 8 / 1 | Partially Verified | No native stress suite
a2z-618 | Check if LL is palindrome or not | 6 / 1 | Partially Verified | No native stress suite
a2z-621 | Find the intersection point of Y LL | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-620 | Detect a loop in LL | 9 / 1 | Partially Verified | No native stress suite
a2z-622 | Find the starting point in LL | 9 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-623 | Length of loop in LL | 9 / 1 | Partially Verified | No native stress suite
a2z-614 | Reverse LL in group of given size K | 6 / 1 | Partially Verified | No native stress suite
a2z-615 | Rotate a LL | 6 / 1 | Partially Verified | No native stress suite
a2z-613 | Merge two Sorted Lists | 7 / 1 | Partially Verified | No native stress suite
a2z-612 | Flattening of LL | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-616 | Sort LL | 10 / 1 | Partially Verified | No native stress suite
a2z-611 | Clone a LL with random and next pointer | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-609 | Delete all occurrences of a key in DLL | 7 / 1 | Partially Verified | No native stress suite
a2z-610 | Remove duplicates from sorted DLL | 6 / 1 | Partially Verified | No native stress suite
a2z-452 | Find Pairs with Given Sum in Doubly Linked List | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-141 | Minimum Bit Flips to Convert Number | 7 / 1 | Partially Verified | No native stress suite
a2z-143 | Single Number - I | 6 / 1 | Partially Verified | No native stress suite
a2z-144 | Single Number - II | 6 / 1 | Partially Verified | No native stress suite
a2z-145 | Single Number - III | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-140 | Divide two numbers without multiplication and division | 8 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-142 | Power Set Bit Manipulation | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-146 | XOR of numbers in a given range | 6 / 1 | Partially Verified | No native stress suite
a2z-541 | Assign Cookies | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-543 | Lemonade Change | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-489 | Fractional Knapsack | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-542 | Jump Game - I | 7 / 1 | Partially Verified | No native stress suite
a2z-551 | Shortest Job First | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-547 | Job sequencing Problem | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-549 | N meetings in one room | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-550 | Non-overlapping Intervals | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-546 | Insert Interval | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-712 | Merge Intervals | 6 / 1 | Partially Verified | No native stress suite
a2z-548 | Minimum number of platforms required for a railway | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-545 | Valid Paranthesis Checker | 7 / 2 | Partially Verified | No native stress suite
a2z-544 | Candy | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-595 | Jump Game II | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-922 | Maximum Points You Can Obtain from Cards | 6 / 1 | Partially Verified | No native stress suite
a2z-929 | Longest Substring Without Repeating Characters | 7 / 2 | Partially Verified | No native stress suite
a2z-930 | Max Consecutive Ones III | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-926 | Fruit Into Baskets | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-928 | Longest Substring With At Most K Distinct Characters | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-927 | Longest Repeating Character Replacement | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-931 | Minimum Window Substring | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-925 | Number of Substrings Containing All Three Characters | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-923 | Binary Subarrays With Sum | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-924 | Count number of Nice subarrays | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-988 | Subarrays with K Different Integers | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-390 | Implement Stack using Arrays | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-387 | Implement Queue using Arrays | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-392 | Implement Stack using Queue | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-389 | Implement Queue using Stack | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-391 | Implement stack using Linkedlist | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-388 | Implement queue using Linkedlist | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-966 | Balanced Paranthesis | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-968 | Next Greater Element | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-969 | Next Greater Element - 2 | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-967 | Asteroid Collision | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-971 | Sum of Subarray Minimums | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-972 | Sum of Subarray Ranges | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-970 | Remove K Digits | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-958 | Implement Min Stack | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-963 | Sliding Window Maximum | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-965 | Trapping Rainwater | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-959 | Largest rectangle in a histogram | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-962 | Maximum Rectangles | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-964 | Stock span problem | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-957 | Celebrity Problem | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-961 | LRU Cache | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-960 | LFU Cache | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-133 | Inorder Traversal | 7 / 1 | Partially Verified | No native stress suite
a2z-137 | Preorder Traversal | 6 / 1 | Partially Verified | No native stress suite
a2z-135 | Postorder Traversal | 7 / 1 | Partially Verified | No native stress suite
a2z-134 | Level Order Traversal | 6 / 1 | Partially Verified | No native stress suite
a2z-136 | Pre, Post, Inorder in one traversal | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-131 | Maximum Depth in BT | 7 / 1 | Partially Verified | No native stress suite
a2z-129 | Check if two trees are identical or not | 7 / 1 | Partially Verified | No native stress suite
a2z-127 | Check for balanced binary tree | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-130 | Diameter of Binary Tree | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-132 | Maximum path sum | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-128 | Check for symmetrical BTs | 9 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-185 | Children Sum Property in Binary Tree | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-126 | Zig Zag or Spiral Traversal | 7 / 1 | Partially Verified | No native stress suite
a2z-116 | Boundary Traversal | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-125 | Vertical Order Traversal | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-124 | Top View of BT | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-115 | Bottom view of BT | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-123 | Right/Left View of BT | 7 / 1 | Partially Verified | No native stress suite
a2z-122 | Print root to leaf path in BT | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-118 | LCA in BT | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-119 | Maximum Width of BT | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-121 | Print all nodes at a distance of K in BT | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-120 | Minimum time taken to burn the BT from a given Node | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-117 | Count total nodes in a complete BT | 6 / 1 | Partially Verified | No native stress suite
a2z-486 | Flatten Binary Tree to Linked List | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-111 | Requirements needed to construct a unique BT | 9 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-110 | Construct a BT from Preorder and Inorder | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-109 | Construct a BT from Postorder and Inorder | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-112 | Serialize and De-serialize BT | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-139 | Morris Inorder Traversal | 7 / 1 | Partially Verified | No native stress suite
a2z-138 | Morris Preorder Traversal | 6 / 1 | Partially Verified | No native stress suite
a2z-108 | Search in BST | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-107 | Floor and Ceil in a BST | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-104 | Insert a given node in BST | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-102 | Delete a node in BST | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-105 | Kth Smallest and Largest element in BST | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-100 | Check if a tree is a BST or not | 10 / 1 | Partially Verified | No native stress suite
a2z-106 | LCA in BST | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-101 | Construct a BST from a preorder traversal | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-103 | Inorder successor and predecessor in BST | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-96 | BST iterator | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-99 | Two sum in BST | 6 / 1 | Partially Verified | No native stress suite
a2z-97 | Correct BST with two nodes swapped | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-98 | Largest BST in Binary Tree | 9 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-573 | Heapify Algorithm | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-570 | Build heap from a given Array | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-576 | Implement Min Heap | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-575 | Implement Max Heap | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-571 | Check if an array represents a min heap | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-572 | Convert Min Heap to Max Heap | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-574 | Heap Sort | 6 / 4 | Partially Verified | 
a2z-578 | K-th Largest element in an array | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-567 | Kth largest element in a stream of running integers | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-529 | Traversal Techniques | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-528 | Connected Components | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-535 | Number of provinces | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-534 | Number of islands | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-531 | Flood fill algorithm | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-533 | Number of enclaves | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-536 | Rotten Oranges | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-530 | Distance of nearest cell having one | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-537 | Surrounded Regions | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-532 | Number of distinct islands | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-501 | Detect a cycle in an undirected graph | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-499 | Bipartite graph | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-502 | Topological sort or Kahn's algorithm | 5 / 1 | Partially Verified | No native stress suite
a2z-500 | Detect a cycle in a directed graph | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-506 | Find eventual safe states | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-504 | Course Schedule I | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-505 | Course Schedule II | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-503 | Alien Dictionary | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-507 | Shortest path in DAG | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-508 | Shortest path in undirected graph with unit weights | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-509 | Word ladder I | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-510 | Word ladder II | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-520 | Dijkstra's algorithm | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-526 | Print Shortest Path | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-527 | Shortest Distance in a Binary Maze | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-525 | Path with minimum effort | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-519 | Cheapest flight within K stops | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-523 | Minimum multiplications to reach end | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-524 | Number of ways to arrive at destination | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-518 | Bellman ford algorithm | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-522 | Floyd warshall algorithm | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-521 | Find the city with the smallest number of neighbors | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-516 | Disjoint Set | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-517 | Find the MST weight | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-515 | Number of operations to make network connected | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-511 | Accounts merge | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-514 | Number of islands II | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-512 | Making a large island | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-513 | Most stones removed with same row or column | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-498 | Kosaraju's algorithm | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-497 | Bridges in graph | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-496 | Articulation point in graph | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-287 | Climbing stairs | 7 / 2 | Partially Verified | No native stress suite
a2z-288 | Frog Jump | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-289 | Frog jump with K distances | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-291 | Maximum sum of non adjacent elements | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-290 | House robber | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-292 | Ninja's training | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-297 | Grid unique paths | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-300 | Unique paths II | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-298 | Minimum Falling Path Sum | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-299 | Triangle | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-296 | Cherry pickup II | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-301 | Best time to buy and sell stock | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-302 | Best time to buy and sell stock II | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-303 | Best time to buy and sell stock III | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-304 | Best time to buy and sell stock IV | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-305 | Best time to buy and sell stock with transaction fees | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-323 | Subset sum equals to target | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-321 | Partition equal subset sum | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-320 | Partition a set into two subsets with minimum absolute sum difference | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-318 | Count subsets with sum K | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-317 | Count partitions with given difference | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-315 | 0 and 1 Knapsack | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-319 | Minimum coins | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-324 | Target sum | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-316 | Coin change II | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-325 | Unbounded knapsack | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-322 | Rod cutting problem | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-636 | Longest Increasing Subsequence | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-851 | Print Longest Increasing Subsequence | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-603 | Largest Divisible Subset | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-640 | Longest String Chain | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-633 | Longest Bitonic Subsequence | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-780 | Number of Longest Increasing Subsequences | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-308 | Longest common subsequence | 7 / 1 | Partially Verified | No native stress suite
a2z-309 | Longest common substring | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-310 | Longest palindromic subsequence | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-312 | Minimum insertions to make string palindrome | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-311 | Minimum insertions or deletions to convert string A to B | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-313 | Shortest common supersequence | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-306 | Distinct subsequences | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-307 | Edit distance | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-314 | Wildcard matching | 8 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-327 | Matrix chain multiplication | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-326 | Burst balloons | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-329 | Palindrome partitioning II | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-810 | Partition Array for Maximum Sum | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-276 | Different Ways to Evaluate a Boolean Expression | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-1028 | Trie Implementation and Operations | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-1027 | Trie Implementation and Advanced Operations | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-1023 | Longest Word with All Prefixes | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-1026 | Number of distinct substrings in a string | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-1024 | Maximum XOR of two numbers in an array | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-1025 | Maximum Xor with an element from an array | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-984 | Reverse every word in a string | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-983 | Minimum number of bracket reversals to make an expression balanced | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-982 | Count and say | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-979 | Rabin Karp Algorithm | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-981 | Z function | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-977 | KMP Algorithm or LPS array | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-980 | Shortest Palindrome | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-978 | Longest happy prefix | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-653 | Print all primes till N | 5 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-652 | Prime factorisation of a Number | 6 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
a2z-651 | Count primes in range L to R | 7 / 0 | Partially Verified | No private tests found, Public answers need independent verification, No native stress suite
basics-beginner | Printing Basics | 1 / 0 | Pending Validation | No private tests found
basics-easy | Variables and Data Types | 2 / 0 | Pending Validation | No private tests found
basics-medium | Input / Output and Operators | 2 / 0 | Pending Validation | No private tests found
basics-challenge | Decision Making (If-Else / Switch) | 2 / 0 | Pending Validation | No private tests found
printing-beginner | Printing Basics | 1 / 0 | Pending Validation | No private tests found
printing-easy | Welcome User | 2 / 0 | Pending Validation | No private tests found
printing-medium | Format Output | 2 / 0 | Pending Validation | No private tests found
printing-challenge | Round Value Output | 2 / 0 | Pending Validation | No private tests found
datatypes-beginner | Multiply Two Numbers | 2 / 0 | Pending Validation | No private tests found
datatypes-easy | Celsius to Fahrenheit | 2 / 0 | Pending Validation | No private tests found
datatypes-medium | ASCII Value of Character | 2 / 0 | Pending Validation | No private tests found
datatypes-challenge | Size of Datatypes | 2 / 0 | Pending Validation | No private tests found
conditions-beginner | Decision Making (If-Else / Switch) | 2 / 0 | Pending Validation | No private tests found
conditions-easy | Even or Odd Check | 2 / 0 | Pending Validation | No private tests found
conditions-medium | Max of Three Integers | 2 / 0 | Pending Validation | No private tests found
conditions-challenge | Leap Year Checker | 2 / 0 | Pending Validation | No private tests found
loops-beginner | Sum from 1 to N | 2 / 0 | Pending Validation | No private tests found
loops-easy | N-th Fibonacci Number | 2 / 0 | Pending Validation | No private tests found
loops-medium | Print Multiples of Three | 2 / 0 | Pending Validation | No private tests found
loops-challenge | Check Prime Number | 2 / 0 | Pending Validation | No private tests found
functions-beginner | Simple Addition Function | 2 / 0 | Pending Validation | No private tests found
functions-easy | Calculate Area of Rectangle | 2 / 0 | Pending Validation | No private tests found
functions-medium | Convert Hours to Minutes | 2 / 0 | Pending Validation | No private tests found
functions-challenge | Exponent Power Calculator | 2 / 0 | Pending Validation | No private tests found
patterns-beginner | Star Sequence | 2 / 0 | Pending Validation | No private tests found
patterns-easy | Square Star Pattern | 2 / 0 | Pending Validation | No private tests found
patterns-medium | Right Triangle Pattern | 2 / 0 | Pending Validation | No private tests found
patterns-challenge | Number Pyramid | 2 / 0 | Pending Validation | No private tests found
math-beginner | Count Digits | 3 / 0 | Pending Validation | No private tests found
math-easy | Reverse a Number | 2 / 0 | Pending Validation | No private tests found
math-medium | Check Prime | 2 / 0 | Pending Validation | No private tests found
math-challenge | Armstrong Number Check | 2 / 0 | Pending Validation | No private tests found
array-beginner | Array Access | 2 / 0 | Pending Validation | No private tests found
array-easy | Sum of Array | 2 / 0 | Pending Validation | No private tests found
array-medium | Find Largest Element | 2 / 0 | Pending Validation | No private tests found
array-challenge | Find Smallest Element | 2 / 0 | Pending Validation | No private tests found
recursion-beginner | Sum of N Natural Numbers | 2 / 0 | Pending Validation | No private tests found
recursion-easy | Fibonacci recursive | 2 / 0 | Pending Validation | No private tests found
recursion-medium | Factorial of N | 2 / 0 | Pending Validation | No private tests found
recursion-challenge | String Palindrome Check | 2 / 0 | Pending Validation | No private tests found
bitmanip-beginner | Power of Two | 2 / 0 | Pending Validation | No private tests found
bitmanip-easy | Count Set Bits | 2 / 0 | Pending Validation | No private tests found
bitmanip-medium | Single Number | 2 / 0 | Pending Validation | No private tests found
bitmanip-challenge | Bit Swap Required | 2 / 0 | Pending Validation | No private tests found
dp-beginner | Fibonacci DP | 2 / 0 | Pending Validation | No private tests found
dp-easy | Climbing Stairs | 2 / 0 | Pending Validation | No private tests found
dp-medium | Minimum Path Sum | 1 / 0 | Pending Validation | No private tests found
dp-challenge | Optimal Path DP | 1 / 0 | Pending Validation | No private tests found
arr_cp1 | Second Largest Element | 2 / 0 | Pending Validation | No private tests found
arr_cp2 | Rotate Array by K Places | 2 / 0 | Pending Validation | No private tests found
arr_cp3 | Find Single Element | 2 / 0 | Pending Validation | No private tests found
arr_cp4 | Longest Subarray with Sum K | 2 / 0 | Pending Validation | No private tests found
arr_cp5 | Two Sum | 2 / 0 | Pending Validation | No private tests found
arr_cp6 | Sort Array of 0s, 1s, and 2s | 2 / 0 | Pending Validation | No private tests found
arr_cp7 | Majority Element I | 2 / 0 | Pending Validation | No private tests found
arr_cp9 | Rearrange Array by Sign | 2 / 0 | Pending Validation | No private tests found
arr_cp10 | Buy and Sell Stock | 2 / 0 | Pending Validation | No private tests found
arr_cp11 | Next Permutation | 2 / 0 | Pending Validation | No private tests found
arr_cp12 | Leaders in an Array | 2 / 0 | Pending Validation | No private tests found
arr_cp13 | Longest Consecutive Sequence | 2 / 0 | Pending Validation | No private tests found
arr_cp14 | Set Matrix Zeroes | 2 / 0 | Pending Validation | No private tests found
arr_cp15 | Rotate Matrix 90 Degrees | 2 / 0 | Pending Validation | No private tests found
arr_cp16 | Spiral Matrix Traversal | 2 / 0 | Pending Validation | No private tests found
arr_cp17 | Subarray Sum Equals K | 2 / 0 | Pending Validation | No private tests found
arr_cp18 | Pascal's Triangle | 2 / 0 | Pending Validation | No private tests found
arr_cp19 | Majority Element II | 2 / 0 | Pending Validation | No private tests found
arr_cp20 | 3Sum | 2 / 0 | Pending Validation | No private tests found
arr_cp21 | 4Sum | 1 / 0 | Pending Validation | No private tests found
arr_cp22 | Subarrays with XOR K | 2 / 0 | Pending Validation | No private tests found
arr_cp24 | Merge Arrays In-Place | 2 / 0 | Pending Validation | No private tests found
arr_cp25 | Missing and Repeating | 2 / 0 | Pending Validation | No private tests found
arr_cp26 | Count Inversions | 2 / 0 | Pending Validation | No private tests found
arr_cp27 | Reverse Pairs | 2 / 0 | Pending Validation | No private tests found
arr_cp28 | Maximum Product Subarray | 2 / 0 | Pending Validation | No private tests found
dp_cp1 | DP 1. Introduction to Dynamic Programming  Memoization  Tabulation  Space Optimi | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp2 | DP 2. Climbing Stairs  Learn How to Write 1D Recurrence Relations | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp3 | DP 3. Frog Jump  Dynamic Programming  Learn to write 1D DP | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp4 | DP 4. Frog Jump with K Distance  Lecture 3 Follow Up Question | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp5 | DP 5. Maximum Sum of Non-Adjacent Elements  House Robber  1-D  DP on Subsequence | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp6 | DP 6. House Robber 2  1D DP  DP on Subsequences | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp7 | DP 7. Ninjas Training  MUST WATCH for 2D CONCEPTS 🔥  Vacation  Atcoder  2D DP | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp8 | DP 8. Grid Unique Paths  Learn Everything about DP on Grids  ALL TECHNIQUES 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp9 | DP 9. Unique Paths 2  DP on Grid with Maze Obstacles | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp10 | DP 10. Minimum Path Sum in Grid  Asked to me In Microsoft Internship Interview   | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp11 | DP 11. Triangle  Fixed Starting Point and Variable Ending Point  DP on GRIDS | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp12 | DP 12. Minimum/Maximum Falling Path Sum  Variable Starting and Ending Points  DP | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp13 | DP 13. Cherry Pickup II  3D DP Made Easy  DP On Grids | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp14 | DP 14. Subset Sum Equals to Target  Identify DP on Subsequences and Ways to Solv | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp15 | DP 15. Partition Equal Subset Sum  DP on Subsequences | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp16 | Dp 16. Partition A Set Into Two Subsets With Minimum Absolute Sum Difference  DP | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp17 | DP 17. Counts Subsets with Sum K  Dp on Subsequences | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp18 | DP 18. Count Partitions With Given Difference  Dp on Subsequences | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp19 | DP 19. 0/1 Knapsack  Recursion to Single Array Space Optimised Approach  DP on S | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp20 | DP 20. Minimum Coins  DP on Subsequences  Infinite Supplies Pattern | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp21 | DP 21. Target Sum  DP on Subsequences | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp22 | DP 22. Coin Change 2  Infinite Supply Problems   DP on Subsequences | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp23 | DP 23. Unbounded Knapsack  1-D Array Space Optimised Approach | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp24 | DP 24. Rod Cutting Problem  1D Array Space Optimised Approach | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp25 | Dp 25. Longest Common Subsequence  Top Down  Bottom-Up  Space Optimised  DP on S | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp26 | DP 26. Print Longest Common Subsequence  Dp on Strings | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp27 | DP 27. Longest Common Substring  DP on Strings 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp28 | DP 28. Longest Palindromic Subsequence | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp29 | DP 29. Minimum Insertions to Make String Palindrome | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp30 | DP 30. Minimum Insertions/Deletions to Convert String A to String B | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp31 | DP 31. Shortest Common Supersequence  DP on Strings | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp32 | DP 32. Distinct Subsequences  1D Array Optimisation Technique 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp33 | DP 33. Edit Distance  Recursive to 1D Array Optimised Solution 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp34 | DP 34. Wildcard Matching  Recursive to 1D Array Optimisation 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp35 | DP 35. Best Time to Buy and Sell Stock  DP on Stocks 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp36 | DP 36. Buy and Sell Stock - II  Recursion to Space Optimisation | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp37 | DP 37. Buy and Sell Stocks III  Recursion to Space Optimisation | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp38 | DP 38. Buy and Stock Sell IV  Recursion to Space Optimisation | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp39 | DP 39. Buy and Sell Stocks With Cooldown  Recursion to Space Optimisation | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp40 | DP 40. Buy and Sell Stocks With Transaction Fee  Recursion to Space Optimisation | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp41 | DP 41. Longest Increasing Subsequence  Memoization | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp42 | DP 42. Printing Longest Increasing Subsequence  Tabulation  Algorithm | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp43 | DP 43. Longest Increasing Subsequence  Binary Search  Intuition | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp44 | DP 44. Largest Divisible Subset  Longest Increasing Subsequence | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp45 | DP 45. Longest String Chain  Longest Increasing Subsequence  LIS | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp46 | DP 46. Longest Bitonic Subsequence  LIS | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp47 | DP 47. Number of Longest Increasing Subsequences | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp48 | DP 48. Matrix Chain Multiplication  MCM  Partition DP Starts 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp49 | DP 49. Matrix Chain Multiplication  Bottom-Up  Tabulation | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp50 | DP 50. Minimum Cost to Cut the Stick | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp51 | DP 51. Burst Balloons  Partition DP  Interactive G-Meet Session Update | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp52 | DP 52. Evaluate Boolean Expression to True  Partition DP | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp53 | DP 53. Palindrome Partitioning - II  Front Partition 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp54 | DP 54. Partition Array for Maximum Sum  Front Partition 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp55 | DP 55. Maximum Rectangle Area with all 1s  DP on Rectangles | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
dp_cp56 | DP 56. Count Square Submatrices with All Ones  DP on Rectangles 🔥 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
cp1 | Intro to Programming | 1 / 0 | Pending Validation | No private tests found
cp2 | Variables & Conditions | 3 / 0 | Pending Validation | No private tests found
cp3 | Loops & Logic Building | 3 / 0 | Pending Validation | No private tests found
cp4 | STL & Collections | 2 / 0 | Pending Validation | No private tests found
sheet_cp3 | Contains Duplicate | 2 / 0 | Pending Validation | No private tests found
sheet_cp4 | Product Except Self | 2 / 0 | Pending Validation | No private tests found
sheet_cp10 | Next Greater Element | 2 / 0 | Pending Validation | No private tests found
sheet_cp11 | Invert Tree | 1 / 0 | Pending Validation | No private tests found
sheet_cp13 | LCA of BST | 2 / 0 | Pending Validation | No private tests found
sheet_cp15 | Number of Islands | 1 / 0 | Pending Validation | No private tests found
sheet_cp16 | Path in Graph | 2 / 0 | Pending Validation | No private tests found
sheet_cp18 | Coin Change | 2 / 0 | Pending Validation | No private tests found
sheet_cp20 | Max Meetings | 1 / 0 | Pending Validation | No private tests found
graph_cp1 | G1 Introduction to Graph Types Different Conventions Used | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp2 | G2 Graph Representation in C Two Ways to Represent | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp3 | G3 Graph Representation in Java Two Ways to Represent | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp4 | G4 What are Connected Components  | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp5 | G5 BreadthFirst Search BFS C and Java Traversal Technique in Graphs | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp6 | G6 DepthFirst Search DFS C and Java Traversal Technique in Graphs | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp7 | G7 Number of Provinces C Java Connected Components | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp8 | G8 Number of Islands Number of Connected Components in Matrix C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp9 | G9 Flood Fill Algorithm C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp10 | G10 Rotten Oranges C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp11 | G11 Detect a Cycle in an Undirected Graph using BFS C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp12 | G12 Detect a Cycle in an Undirected Graph using DFS C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp13 | G13 Distance of nearest cell having 1 01 Matrix C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp14 | G14 Surrounded Regions Replace Os with Xs C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp15 | G15 Number of Enclaves Multisource BFS C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp16 | G16 Number of Distinct Islands Constructive Thinking DFS C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp17 | G17 Bipartite Graph BFS C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp18 | G18 Bipartite Graph DFS C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp19 | G19 Detect cycle in a directed graph using DFS Java C | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp20 | G20 Find Eventual Safe States DFS | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp21 | G21 Topological Sort Algorithm DFS | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp22 | G22 Kahns Algorithm Topological Sort Algorithm BFS | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp23 | G23 Detect a Cycle in Directed Graph Topological Sort Kahns Algorithm BFS | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp24 | G24 Course Schedule I and II Prerequisite Tasks Topological Sort | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp25 | G25 Find Eventual Safe States BFS Topological Sort | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp26 | G26 Alien Dictionary Topological Sort | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp27 | G27 Shortest Path in Directed Acyclic Graph Topological Sort | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp28 | G28 Shortest Path in Undirected Graph with Unit Weights | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp29 | G29 Word Ladder I Shortest Paths | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp30 | G30 Word Ladder 2 Shortest Paths | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp31 | G31 Word Ladder 2 Optimised Approach for Leetcode | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp32 | G32 Dijkstras Algorithm Using Priority Queue C and Java Part 1 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp33 | G33 Dijkstras Algorithm Using Set Part 2 | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp34 | G34 Dijkstras Algorithm Why PQ and not Q Intuition Time Complexity Derivation Pa | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp35 | G35 Print Shortest Path Dijkstras Algorithm | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp36 | G36 Shortest Distance in a Binary Maze | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp37 | G37 Path With Minimum Effort | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp38 | G38 Cheapest Flights Within K Stops | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp39 | G39 Minimum Multiplications to Reach End | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp40 | G40 Number of Ways to Arrive at Destination | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp41 | G41 Bellman Ford Algorithm | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp42 | G42 Floyd Warshall Algorithm | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp43 | G43 Find the City With the Smallest Number of Neighbours at a Threshold Distance | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp44 | G44 Minimum Spanning Tree Theory | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp45 | G45 Prims Algorithm Minimum Spanning Tree C and Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp46 | G46 Disjoint Set Union by Rank Union by Size Path Compression | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp47 | G47 Kruskals Algorithm Minimum Spanning Tree C and Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp48 | G48 Number of Provinces Disjoint Set | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp49 | G49 Number of Operations to Make Network Connected DSU | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp50 | G50 Accounts Merge DSU | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp51 | G51 Number of Islands II Online Queries DSU | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp52 | G52 Making a Large Island DSU | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp53 | G53 Most Stones Removed with Same Row or Column DSU | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp54 | G54 Strongly Connected Components Kosarajus Algorithm | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp55 | G55 Bridges in Graph Using Tarjans Algorithm of time in and low time | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
graph_cp56 | G56 Articulation Point in Graph | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp1 | L1. Assign Cookies  Greedy Algorithm Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp2 | L2. Lemonade Change  Greedy Algorithm Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp3 | L3. Shortest Job First (or SJF) CPU Scheduling | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp4 | L4. Jump Game - I  Greedy Algorithm Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp5 | L5. Jump Game - II  Greedy Algorithm Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp6 | L6. Job Sequencing Problem  Greedy Algorithm Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp7 | L7. N Meeting in One Room  Greedy Algorithms Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp8 | L8. Non Overlapping Intervals  Greedy Algorithms Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp9 | L9. Insert Intervals  Greedy Algorithms Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp10 | L10. Minimum number of platforms required in a railway station | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp11 | L11. Valid Parenthesis String  Multiple Approaches | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp12 | L12. Candy  Slope Approach Intuition Based | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
greedy_cp13 | L13. Fractional Knapsack Algorithm | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
hash_cp1 | Hashing Introduction | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints, Video or assessment without a judged function
hash_cp2 | Count frequencies of elements | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints, Video or assessment without a judged function
hash_cp3 | Highest/Lowest Frequency Elements | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints, Video or assessment without a judged function
ll_cp1 | Paid LinkedList Bootcamp Launch Video | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
ll_cp3 | L2 Deletion and Insertion in LL 8 Problems | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
ll_cp4 | L3 Introduction to Doubly LinkedList Insertions and Deletions | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
ll_cp5 | L4 Reverse a DLL Multiple Approaches | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
ll_cp26 | L25 Merge K Sorted Lists Multiple Approaches | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
ll_cp29 | L28 Design a Browser History LinkedList Implementation | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
oops_cp1 | Classes and Objects | 1 / 0 | Pending Validation | No private tests found
oops_cp2 | Inheritance and Polymorphism | 1 / 0 | Pending Validation | No private tests found
rec_cp1 | Re 1. Introduction to Recursion / Recursion Tree / Stack Space / Strivers A2Z DSA Course | 2 / 0 | Pending Validation | No private tests found
rec_cp2 | Re 2. Problems on Recursion / Strivers A2Z DSA Course | 2 / 0 | Pending Validation | No private tests found
rec_cp3 | Re 3. Parameterised and Functional Recursion / Strivers A2Z DSA Course | 2 / 0 | Pending Validation | No private tests found
rec_cp4 | Re 4. Problems on Functional Recursion / Strivers A2Z DSA Course | 2 / 0 | Pending Validation | No private tests found
rec_cp5 | Re 5. Multiple Recursion Calls / Problems / Strivers A2Z DSA Course | 2 / 0 | Pending Validation | No private tests found
rec_cp6 | L6. Recursion on Subsequences / Printing Subsequences | 2 / 0 | Pending Validation | No private tests found
rec_cp7 | L7. All Kind of Patterns in Recursion / Print All / Print one / Count | 2 / 0 | Pending Validation | No private tests found
rec_cp8 | Merge Sort / Algorithm / Pseudocode / Dry Run / Code / Strivers A2Z DSA Course | 2 / 0 | Pending Validation | No private tests found
rec_cp9 | Quick Sort For Beginners / Strivers A2Z DSA Course | 2 / 0 | Pending Validation | No private tests found
rec_cp10 | L8. Combination Sum / Recursion / Leetcode / C++ / Java | 2 / 0 | Pending Validation | No private tests found
rec_cp11 | L9. Combination Sum II / Leetcode / Recursion / Java / C++ | 2 / 0 | Pending Validation | No private tests found
rec_cp12 | L10. Subset Sum I / Recursion / C++ / Java | 2 / 0 | Pending Validation | No private tests found
rec_cp13 | L11. Subset Sum II / Leetcode / Recursion | 2 / 0 | Pending Validation | No private tests found
rec_cp14 | L12. Print all Permutations of a String/Array / Recursion / Approach - 1 | 2 / 0 | Pending Validation | No private tests found
rec_cp15 | L13. Print all Permutations of a String/Array / Recursion / Approach - 2 | 2 / 0 | Pending Validation | No private tests found
rec_cp16 | L14. N-Queens / Leetcode Hard / Backtracking | 2 / 0 | Pending Validation | No private tests found
rec_cp17 | L15. Sudoko Solver / Backtracking | 2 / 0 | Pending Validation | No private tests found
rec_cp18 | L16. M-Coloring Problem / Backtracking | 2 / 0 | Pending Validation | No private tests found
rec_cp19 | L17. Palindrome Partitioning / Leetcode / Recursion / C++ / Java | 2 / 0 | Pending Validation | No private tests found
rec_cp20 | L19. Rat in A Maze / Backtracking | 2 / 0 | Pending Validation | No private tests found
rec_cp21 | L18. K-th Permutation Sequence / Leetcode | 2 / 0 | Pending Validation | No private tests found
rec_cp22 | Count Inversions in an Array / Brute and Optimal | 2 / 0 | Pending Validation | No private tests found
sq_cp1 | L1 Introduction to Stack and Queue Implementation using Data Structures | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp2 | L2 Check for Balanced Parentheses Stack and Queue | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp3 | L3 Prefix Infix and Postfix Conversion Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp4 | L4 Implement Min Stack Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp5 | L5 Next Greater Element Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp6 | L6 Next Greater Element II Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp7 | L7 Previous Smaller Element Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp8 | L8 Trapping Rainwater 2 Approaches Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp9 | L9 Sum of Subarray Minimum Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp10 | L10 Sum of subarray ranges Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp11 | L11 Aestroid Collisions Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp12 | L12 Largest Rectangle in Histogram Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp13 | L13 Maximal Rectangle Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp14 | L14 Remove K Digits Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp15 | L15 Stock Span Problem Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp16 | L16 Sliding Window Maximum Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp17 | L17 The Celebrity Problem Stack and Queue Playlist | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp18 | L18 Implement LRU Cache | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
sq_cp19 | Implement LFU cache in CJava LeetcodeHard | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp1 | Announcing the FREE ka TREE SERIES shorts | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp2 | L1 Introduction to Trees Types of Trees | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp3 | L2 Binary Tree Representation in C | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp4 | L3 Binary Tree Representation in Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp5 | L4 Binary Tree Traversals in Binary Tree BFS DFS | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp34 | L33 Requirements needed to construct a Unique Binary Tree Theory | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp38 | L37 Morris Traversal Preorder Inorder C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp40 | L39 Introduction to Binary Search Tree BST | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp42 | L41 Ceil in a Binary Search Tree BST C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp43 | L42 Floor in a Binary Search Tree BST C Java | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp49 | L48 Construct a BST from a preorder traversal 3 Methods | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp50 | L49 Inorder SuccessorPredecessor in BST 3 Methods | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp51 | L50 Binary Search Tree Iterator BST OH Space | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp52 | L51 Two Sum In BST Check if there exists a pair with Sum K | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp53 | L52 Recover BST Correct BST with two nodes swapped | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
tree_cp54 | L53 Largest BST in Binary Tree | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Video or assessment without a judged function
zeroToCodingQuestions-q1 | Your First Words | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q2 | Line Breaking Magic | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q3 | Pattern Architect | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q4 | The Listening Machine | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q5 | Interactive Greeting | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q6 | The Digital Calculator | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q7 | The Remainder Detective | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q8 | Container Matching | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q9 | The Ultimate Swap | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q10 | Eligible to Vote? | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q11 | Odd or Even? | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q12 | The Counting Machine | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingQuestions-q13 | Broken Loop Rescue | 0 / 0 | Pending Validation | No private tests found, No fixtures found, Missing constraints
zeroToCodingMonacoQuestions-1 | Print Hello World | 1 / 0 | Pending Validation | No private tests found
zeroToCodingMonacoQuestions-2 | Print Multiple Lines | 1 / 0 | Pending Validation | No private tests found
zeroToCodingMonacoQuestions-3 | Understanding Variables | 1 / 0 | Pending Validation | No private tests found
zeroToCodingMonacoQuestions-4 | Input/Output Expedition | 2 / 0 | Pending Validation | No private tests found
zeroToCodingMonacoQuestions-5 | Making Choices (If Else) | 1 / 0 | Pending Validation | No private tests found
zeroToCodingMonacoQuestions-6 | Repeating Work (Loops) | 1 / 0 | Pending Validation | No private tests found
zeroToCodingMonacoQuestions-7 | Mastering Patterns | 1 / 0 | Pending Validation | No private tests found
6a27b941fbfdc94f044d5fde | Two Sum | 2 / 2 | Partially Verified | 
6a27b941fbfdc94f044d5fdf | Maximum Subarray | 2 / 3 | Partially Verified | 
6a27b942fbfdc94f044d5fe1 | Third Maximum Number | 2 / 2 | Partially Verified | 
