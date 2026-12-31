/**
 * Which pictures go with a formula card and a question pattern (by key) and with a lesson section (by its English
 * heading), for each maths chapter. onePerLine: formula cards that are a list of separate facts; lines: a long
 * formula cut by hand. The pictures themselves are loaded only when a page shows one (ShapeDrawings.jsx).
 */
const r = String.raw;

export const CHAPTERS = {
  geometry: {
    formulas: {
      parallel_angles: ['corresponding', 'alternate', 'cointerior'],
      triangle_angle_sum: ['angleSum', 'exterior'],
      triangle_side_rule: ['threeSides', 'pythagoras'],
      centres: ['centroid', 'incentre', 'circumcentre', 'orthocentre'],
      similar: ['similar'],
      chord: ['chord', 'crossChords'],
      circle_angle: ['centreAngle', 'semicircleAngle', 'cyclic'],
      tangent: ['twoTangents', 'tangentLength', 'tangentSecant'],
      common_tangent: ['directTangent', 'transverseTangent'],
      polygon: ['polygonSum', 'polygonExterior', 'diagonals'],
    },
    patterns: {
      parallel_lines_angles: ['corresponding', 'alternate', 'cointerior'],
      triangle_angles: ['angleSum', 'exterior'],
      triangle_sides: ['threeSides', 'pythagoras'],
      triangle_centres: ['centroid', 'incentre', 'circumcentre', 'orthocentre'],
      congruence: ['congruent'],
      similarity: ['similarInside', 'similar'],
      circle_chords: ['chord', 'crossChords'],
      circle_angles: ['centreAngle', 'semicircleAngle', 'cyclic'],
      circle_tangents: ['twoTangents', 'tangentLength', 'tangentSecant'],
      common_tangents: ['directTangent', 'transverseTangent'],
      quadrilaterals: ['neighbourAngles', 'rhombus', 'midLine'],
      regular_polygons: ['polygonSum', 'polygonExterior', 'diagonals'],
    },
    lessons: {
      'Parallel lines and a crossing line': ['corresponding', 'alternate', 'cointerior'],
      Triangles: ['angleSum', 'exterior'],
      'Congruent and similar triangles': ['congruent', 'similar'],
      'The four centres of a triangle': ['centroid', 'incentre', 'circumcentre', 'orthocentre'],
      'Angles and tangents in a circle': ['centreAngle', 'twoTangents'],
      'Common tangents of two circles': ['directTangent', 'transverseTangent'],
      'Products in a circle': ['crossChords', 'tangentSecant'],
    },
  },
  trigonometry: {
    formulas: {
      six_ratios: ['ratios', 'ratiosFlipped'],
      standard_angles: ['angle3060', 'angle45', 'sineRise'],
      degree_radian: ['radian'],
      square_identities: ['hypOne', 'baseOne', 'heightOne'],
      complementary: ['complement'],
      height_distance: ['tower'],
    },
    patterns: {
      standard_angle_values: ['angle3060', 'angle45', 'sineRise'],
      ratio_from_ratio: ['ratios', 'pythagoras'],
      degree_radian: ['radian'],
      standard_identities: ['hypOne', 'baseOne', 'heightOne'],
      simplify_with_identities: ['hypOne', 'baseOne', 'heightOne'],
      complementary_angles: ['complement'],
      find_the_angle: ['angle3060', 'angle45'],
      height_one_angle: ['tower'],
      height_two_angles: ['twoAngles'],
      shadow_and_ladder: ['shadow', 'ladder'],
    },
    lessons: {
      'The six ratios': ['ratios', 'ratiosFlipped'],
      'The standard angle table': ['angle3060', 'angle45', 'sineRise'],
      'Degree and radian': ['radian'],
      'The three square identities': ['hypOne', 'baseOne', 'heightOne'],
      'Complementary angles': ['complement'],
      'Angle of elevation and depression': ['tower'],
      'Two angles of the same tower': ['twoAngles'],
    },
  },
  mensuration: {
    formulas: {
      triangle_area: ['triangle', 'heron', 'equilateral', 'hexagon'],
      quadrilaterals: ['rectangle', 'square', 'rhombus', 'parallelogram', 'trapezium'],
      circle: ['circle', 'semicircle', 'ring'],
      sector_arc: ['sector'],
      cuboid_cube: ['cuboid', 'cube'],
      cylinder: ['cylinder', 'pipe'],
      cone: ['cone'],
      sphere_hemisphere: ['sphere', 'hemisphere'],
      frustum: ['frustum'],
    },
    onePerLine: ['unit_conversions'],
    patterns: {
      rectangle_fencing: ['rectangle'],
      triangle_heron: ['heron'],
      circle_wheel: ['wheel'],
      cuboid_surface: ['cuboid'],
      cylinder_cone_sphere: ['cylinder', 'cone', 'sphere'],
      hemisphere: ['hemisphere'],
      rhombus_parallelogram_equilateral: ['rhombus', 'parallelogram', 'equilateral'],
      path_area: ['pathOutside', 'pathInside'],
      four_walls_flooring_cost: ['room'],
      sector_arc_area: ['sector'],
      dimension_percent_change: ['scale'],
      melting_and_recasing: ['melt'],
      frustum: ['frustum'],
      water_rise_immersion: ['water'],
      wire_bent_shapes: ['wire'],
      inscribed_circumscribed: ['circleInSquare', 'squareInCircle'],
      right_prism: ['prism'],
      pyramid: ['pyramid'],
    },
    lessons: {
      'Perimeter: the boundary': ['boundary'],
      'Area: the space inside': ['tiles'],
      'Rectangle and square': ['rectangle', 'square'],
      Circles: ['circle'],
      Triangles: ['triangle', 'heron'],
      'Solid shapes: volume and surface area': ['cube', 'cuboid', 'cylinder'],
      'Paths around a park': ['pathOutside'],
    },
  },
  percentage: {
    formulas: { percent_of: ['percentGrid'], percent_change: ['percentChange'], successive_change: ['successive'], more_than_less_than: ['moreLess'], price_consumption: ['sameSpend'], population_growth: ['growth'] },
    patterns: {
      percent_of_number: ['percentGrid'], more_than_less_than: ['moreLess'], successive_change: ['successive'], original_value: ['original'],
      price_consumption: ['sameSpend'], percentage_change: ['percentChange'], find_whole_from_percent: ['partWhole'], one_quantity_as_percent: ['partWhole'],
      population_growth: ['growth'], depreciation: ['decay'], exam_pass_marks: ['passMarks'], marks_percentage: ['partWhole'], election_valid_votes: ['votes'],
      savings_as_percent_income: ['savings'], successive_percentage_of_remainder: ['remainder'], overlap_pass_fail: ['failVenn'],
      fraction_percentage_conversion: ['fractionBars'], dimension_change_compensation: ['sameArea'], area_volume_percent_change: ['successive', 'scale'], percent_equation: ['equalParts'],
    },
    lessons: {
      'What does "per cent" mean?': ['percentGrid'], '"A is what percent of B?"': ['partWhole'], 'Percentage increase and decrease': ['percentChange'],
      'Going backwards: finding the original number': ['original'], 'Successive changes: multiply, do not add': ['successive'],
      'Fractions you should know by heart': ['fractionBars'], '"More than" and "less than" use different bases': ['moreLess'],
    },
  },
  profit_loss: {
    formulas: { profit_percent: ['profit', 'loss'], sp_from_profit: ['cpToSp'], mp_cp_ratio: ['markedPrice'], successive_discount: ['twoDiscounts'], false_weight: ['falseWeight'] },
    patterns: {
      profit_loss_percent: ['profit', 'loss'], find_cp_or_sp: ['cpToSp'], discount_on_marked_price: ['discount'], markup_then_discount: ['markedPrice'],
      false_weight: ['falseWeight'], successive_discounts: ['twoDiscounts'], articles_ratio: ['articles'], target_price: ['markedPrice'], expenses: ['overhead'],
      cp_sp_ratio: ['profit', 'loss'], expenses_target_markup: ['overhead'],
    },
    lessons: {
      'Profit percent and loss percent': ['profit', 'loss'], 'Finding the selling price': ['cpToSp'], 'Marked price and discount': ['discount'],
      'Mark-up and discount together': ['markedPrice'], 'CP of n articles = SP of m articles': ['articles'],
    },
  },
  interest: {
    formulas: { simple_interest: ['simpleInterest'], compound_amount: ['compoundInterest'], half_yearly: ['halfYearly'], ci_si_two_years: ['interestSquare'], ci_si_three_years: ['threeYears'], effective_rate_two_years: ['effectiveRate'] },
    patterns: {
      find_simple_interest: ['simpleInterest'], sum_becomes_n_times_si: ['becomesTimes'], ci_two_years: ['compoundInterest'], ci_si_difference: ['interestSquare'],
      ci_rate_from_amount: ['compoundInterest'], si_reverse_find: ['simpleInterest'], si_two_amounts: ['simpleInterest'], ci_half_yearly_quarterly: ['halfYearly'],
      ci_sum_becomes_times: ['doubling'], si_split_sum: ['splitSum'], ci_si_difference_3years: ['threeYears'],
    },
    lessons: {
      'Simple interest': ['simpleInterest'], 'When money doubles': ['becomesTimes'], 'Compound interest: interest on interest': ['compoundInterest'],
      'Fraction trick and half-yearly interest': ['halfYearly'], 'CI − SI shortcut': ['interestSquare'],
    },
  },
  average: {
    formulas: { average_basic: ['level'], average_ap: ['stairs'], weighted_average: ['weighted'], replacement: ['replaced'], inclusion: ['newMember'], average_speed: ['roundTrip'] },
    patterns: {
      simple_average: ['level'], missing_value: ['level'], join_leave_replace: ['newMember', 'replaced'], average_speed: ['roundTrip'], consecutive_series_average: ['stairs'],
      weighted_combined_groups: ['weighted'], average_after_years: ['groupLater'], subgroup_averages_find_one_group: ['weighted'], average_expenditure_split_period: ['overlapDays'],
    },
    lessons: { 'Average means equal sharing': ['level'], 'Consecutive numbers': ['stairs'], 'Someone joins the group': ['newMember'], 'Combining two groups (weighted average)': ['weighted'], 'One member is replaced': ['replaced'] },
  },
  number_system: {
    formulas: { division_algorithm: ['division'], hcf_lcm_product: ['hcfVenn'], number_of_factors: ['factorGrid'], series_sums: ['sumStairs', 'sumSquares', 'sumCubes'], trailing_zeros: ['zeros'] },
    onePerLine: ['hcf_lcm_fractions'],
    patterns: {
      unit_digit_power: ['unitCycle'], remainder_by_factor: ['division'], hcf_lcm_product: ['hcfVenn'], place_face_value: ['placeValue'], fraction_decimal_compare: ['fractionBars'],
      least_number_add_remove: ['nextMultiple'], factorial_trailing_zeroes: ['zeros'], lcm_exactly_divisible: ['bells'], hcf_exact_divisor: ['hcfCut'], bells_together_again: ['bells'],
    },
    lessons: { 'How division works': ['division'], 'Adding 1 + 2 + 3 + … quickly': ['sumStairs'], 'Least number to add or subtract': ['nextMultiple'], 'HCF and LCM': ['hcfCut', 'bells'], 'The golden link: HCF × LCM': ['hcfVenn'] },
  },
  simplification: {
    formulas: { vbodmas_order: ['orderSteps'], laws_of_indices: ['powerAdd', 'powerCut', 'powerRows'], zero_negative_fractional_index: ['halving'], square_ending_5: ['endFive'] },
    onePerLine: ['surd_rationalise', 'square_root_of_surd', 'nested_roots', 'recurring_decimal', 'simplification_identities', 'digit_sum_check'],
    patterns: {
      bodmas_order: ['orderSteps'], nested_brackets: ['orderSteps'], algebraic_identities: ['squarePlus', 'squareMinus', 'diffSquares'], fraction_chain_of: ['fractionOf'],
      square_cube_roots: ['rootSquare'], surds_indices_laws: ['powerAdd', 'powerCut', 'powerRows', 'halving'], mixed_fraction_operations: ['mixedNumber'],
    },
    lessons: { 'The BODMAS rule': ['orderSteps'], 'Brackets inside brackets': ['orderSteps'], 'A shortcut: difference of two squares': ['diffSquares'], 'Spot the perfect square': ['squarePlus', 'squareMinus'] },
  },
  algebra: {
    formulas: { square_identities: ['squarePlus', 'squareMinus', 'fourAb'], trinomial_square: ['squareThree'], x_plus_1_by_x: ['xPlus'], linear_pair_conditions: ['linesCross', 'linesApart', 'linesSame'], quadratic_roots: ['parabola'] },
    onePerLine: ['cube_identities', 'sum_difference_cubes', 'x_minus_1_by_x', 'special_values_x_1_by_x'],
    lines: { abc_identity: [r`a^3 + b^3 + c^3 - 3abc`, r`= (a + b + c)`, r`\times (a^2 + b^2 + c^2 - ab - bc - ca)`] },
    patterns: {
      square_from_sum_product: ['squarePlus', 'squareMinus'], x_plus_one_over_x_square: ['xPlus'], factorise_and_evaluate: ['factorBox'], pair_linear_equations: ['linesCross'],
      quadratic_sum_product_roots: ['parabola'], sum_of_squares_from_pair: ['squarePlus', 'squareMinus'], divide_equation_trick: ['xPlus'], two_numbers_sum_diff_product: ['sumDiff'], linear_graphs: ['slope'],
    },
    lessons: { 'Three useful identities': ['squarePlus', 'squareMinus', 'diffSquares'], 'The x + 1/x family': ['xPlus'] },
  },
  data_charts: {
    formulas: { pie_value: ['pieSlice'], pie_angle: ['pieAngle'], percent_change: ['percentChange'], average: ['level'], class_mark: ['classMark'] },
    patterns: {
      bar_compare: ['barCompare'], bar_percent_change: ['percentChange'], bar_average_ratio: ['level'], pie_value_from_angle: ['pieSlice'], pie_compare: ['pieCompare'], frequency_polygon_read: ['classMark', 'polygonGraph'],
    },
    lessons: { 'Percent change between bars': ['percentChange'], 'Comparing slices of a pie': ['pieCompare'] },
  },
  ratio_proportion: {
    formulas: { proportion_rule: ['crossMultiply'], divide_in_ratio: ['shareBar'], combine_ratios: ['combineRatios'], mean_third_fourth: ['meanSquare', 'crossMultiply'], add_to_both: ['addBoth'], partnership: ['moneyTime'] },
    patterns: {
      divide_in_ratio: ['shareBar'], combine_ratios: ['combineRatios'], fourth_mean_proportional: ['crossMultiply', 'meanSquare'], ratio_after_change: ['addBoth'],
      income_expenditure: ['sameSaving'], simplify_proportion_terms: ['crossMultiply'], mean_proportional: ['meanSquare'], add_remove_change_ratio: ['addBoth'],
      variation_direct_inverse: ['direct', 'inverse'], vessels_mixture_ratio: ['twoVessels'], transfer_ratio: ['transfer'], equal_parts_ratio: ['equalParts'], add_component_new_ratio: ['addWater'],
    },
    lessons: {
      'Sharing in a ratio': ['shareBar'], 'Proportion: two equal ratios': ['crossMultiply'], 'Joining two ratios (A : B and B : C)': ['combineRatios'],
      'Adding the same number to both terms': ['addBoth'], 'Mean and third proportional': ['meanSquare'],
    },
  },
  partnership: {
    formulas: { profit_ratio: ['moneyTime'], simple_partnership: ['sameTime', 'sameMoney'], changing_capital: ['capitalChange'], late_joining: ['lateJoin'], working_partner: ['workingPartner'] },
    onePerLine: ['find_time'],
    patterns: {
      profit_by_capital: ['sameTime'], capital_times_months: ['moneyTime'], capital_changes_midway: ['capitalChange'], working_partner: ['workingPartner'],
      loss_distribution: ['moneyTime'], salary_plus_share: ['workingPartner'], withdraw_add_capital: ['capitalChange'], equal_profit_inverse: ['moneyTime'],
      three_way_mixed_duration: ['lateJoin', 'capitalChange'],
    },
    lessons: {
      'Share in the ratio of money': ['sameTime'], 'When time is different too': ['moneyTime'], 'A partner who joins later': ['lateJoin'],
      'Money that changes in the middle': ['capitalChange'], 'Working partner and finding the missing piece': ['workingPartner'],
    },
  },
  ages: {
    formulas: { constant_difference: ['ageGap'], ratio_after: ['agesAfter'], ratio_ago: ['agesAgo'], times_after: ['timesAfter'], times_ago: ['timesAgo'], group_total: ['groupLater'] },
    patterns: {
      ratio_and_sum: ['shareBar'], average_age_new_member: ['newMember'], times_now_and_then: ['timesAfter', 'timesAgo'], ratio_now_and_later: ['agesAfter', 'agesAgo'],
      age_at_birth_gap: ['birthGap'], average_age_family_future: ['groupLater'], constant_difference_ratio: ['ageGap'], ratio_terms_add_years: ['addBoth'],
    },
    lessons: { 'Past, present and future ages': ['groupLater'], 'The gap never changes': ['ageGap'], 'Ages in a ratio': ['shareBar'], 'Two ratios at two times': ['agesAfter', 'agesAgo'] },
  },
  mixture_alligation: {
    formulas: { alligation_rule: ['alligation'], mean_price: ['meanPrice'], replacement: ['replaceMilk'], ratio_after_replacement: ['leftFraction'], mix_two_vessels: ['twoVessels'] },
    patterns: {
      mixture_price: ['meanPrice'], alligation_ratio: ['alligation'], add_to_change_ratio: ['addWater'], repeated_replacement: ['replaceMilk', 'leftFraction'],
      mixing_two_mixtures: ['alligation'], dilution_target_concentration: ['addWater'], find_quantity_one_ingredient: ['alligation'], water_milk_profit: ['waterProfit'],
      mixing_for_profit_percent: ['alligation'], two_vessels_final_ratio: ['twoVessels'],
    },
    lessons: {
      'Price of a mixture': ['meanPrice'], 'The rule of alligation': ['alligation'], 'Adding water to a mixture': ['addWater'],
      'Taking out and replacing (repeated dilution)': ['replaceMilk', 'leftFraction'], 'Water is an ingredient that costs ₹0': ['waterProfit'],
    },
  },
  time_work: {
    formulas: { one_day_work: ['oneDay'], two_together: ['together'], three_together: ['threeTogether'], one_alone_from_together: ['oneAlone'], mdh: ['peopleDays'], fill_and_empty: ['fillEmpty'] },
    patterns: {
      two_together: ['together'], one_leaves: ['leavesMidway'], efficiency: ['speedOfWork'], men_days_hours: ['peopleDays'], pairs_together: ['pairPipes'], one_worker: ['oneDay'],
      three_workers: ['threeTogether'], w_together_then_leave: ['leavesMidway'], w_men_days_hours: ['peopleDays'], w_alternate_days: ['turns'], w_wages_share: ['wages'],
    },
    lessons: {
      "One day's work": ['oneDay'], 'Working together': ['together'], 'The total-work (LCM) method': ['together', 'threeTogether'], 'Finding one person from "together"': ['oneAlone'],
      'Efficiency: who works faster?': ['speedOfWork'], 'When someone leaves midway': ['leavesMidway'], 'Sharing the wages': ['wages'],
    },
  },
  pipes_cistern: {
    formulas: { pipe_rate: ['inletPipe', 'outletPipe'], two_inlets: ['twoInlets'], inlet_outlet: ['fillEmpty'], three_pipes: ['threePipes'], leak_time: ['leak'], pair_times: ['pairPipes'], capacity_leak: ['leakCapacity'] },
    patterns: {
      two_filling_pipes: ['twoInlets'], fill_and_leak: ['fillEmpty'], find_the_leak: ['leak'], three_pipes: ['threePipes'], pipe_closed_midway: ['leavesMidway'], fraction_rate: ['partFilled'],
      tank_capacity_litres: ['litres'], delayed_opening: ['openedLater'], inlet_with_two_outlets: ['twoOutlets'], alternate_pipes: ['turns'],
    },
    lessons: { 'Inlet and outlet pipes': ['inletPipe', 'outletPipe'], 'Both pipes open: the net rate': ['fillEmpty'], 'Add for filling, subtract for emptying': ['twoInlets', 'threePipes'], Leaks: ['leak'], 'Pipes closed midway': ['leavesMidway'] },
  },
  time_speed_distance: {
    formulas: { dst: ['dst'], unit_conversion: ['kmh'], avg_speed_equal_distance: ['roundTrip'], relative_speed: ['towards', 'chase'], train_crossing: ['trainPole', 'trainPlatform', 'twoTrains'], boats_streams: ['downstream', 'upstream'] },
    patterns: {
      basic_units: ['dst', 'kmh'], average_speed: ['roundTrip'], train_crossing: ['trainPole', 'trainPlatform'], relative_speed: ['towards', 'chase'], boats_streams: ['downstream', 'upstream'],
      meeting_point: ['meetPoint'], chase_head_start: ['headStart'], part_journey_speeds: ['journeyParts'], stoppage_time: ['stoppage'], races_beats: ['race'],
      circular_track_meeting: ['roundTrack'], boat_round_trip_total_time: ['downstream', 'upstream'], two_trains_crossing: ['twoTrains'],
    },
    lessons: {
      'The one formula you need': ['dst'], 'Changing km/h into m/s': ['kmh'], 'Trains crossing a pole or a platform': ['trainPole', 'trainPlatform'], 'Moving towards each other: relative speed': ['towards', 'chase'],
      'Average speed is not the simple average': ['roundTrip'], 'Two trains crossing each other': ['twoTrains'], 'Boats and streams': ['downstream', 'upstream'],
    },
  },
};
