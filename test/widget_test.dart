import 'package:flutter_test/flutter_test.dart';

import 'package:cleanesia/app.dart';

void main() {
  testWidgets('Landing menampilkan tombol Mulai & Pelajari', (
    WidgetTester tester,
  ) async {
    await tester.pumpWidget(const CleanesiaApp());

    expect(find.text('Mulai Sekarang'), findsOneWidget);
    expect(find.text('Pelajari Lebih Lanjut'), findsOneWidget);
  });
}