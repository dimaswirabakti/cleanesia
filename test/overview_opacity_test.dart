import 'package:cleanesia/features/home/cell_map.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  group('overviewOpacity', () {
    test('penuh sampai zoom 13', () {
      expect(overviewOpacity(3.5), 1);
      expect(overviewOpacity(12.5), 1);
      expect(overviewOpacity(13), 1);
    });

    test('turun linear di antara zoom 13 dan 15', () {
      expect(overviewOpacity(14), closeTo(0.5, 1e-9));
      expect(overviewOpacity(13.5), closeTo(0.75, 1e-9));
    });

    test('hilang mulai zoom 15', () {
      expect(overviewOpacity(15), 0);
      expect(overviewOpacity(18), 0);
    });
  });

  test('overviewCircles: satu penanda per sel, di tengah sel', () {
    final cells = {
      '-8026_110331': CellAgg(3, DateTime.now(), {}),
      '-8027_110331': CellAgg(1, DateTime.now(), {}),
    };
    final circles = overviewCircles(cells);
    expect(circles.length, 2);
    expect(circles.first.point.latitude, closeTo(-8.0255, 1e-9));
    expect(circles.first.point.longitude, closeTo(110.3315, 1e-9));
  });
}
