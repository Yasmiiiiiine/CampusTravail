package dz.campustravail.controller;

import dz.campustravail.service.WilayaCatalog;
import dz.campustravail.service.WilayaCatalog.Wilaya;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Référentiel public des 58 wilayas algériennes (filtrable par pôle NORD / CENTRE / SUD). */
@RestController
public class WilayaController {
    @GetMapping("/api/wilayas")
    public List<Wilaya> list(@RequestParam(required = false) String pole) {
        return WilayaCatalog.findByPole(pole);
    }
}
