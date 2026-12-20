import com.sun.management.HotSpotDiagnosticMXBean;
import java.lang.management.ManagementFactory;
import java.lang.management.GarbageCollectorMXBean;
import java.util.stream.Collectors;

public class JEP521_GenerationalShenandoah {
    public static void main(String[] args) {
        var vm = ManagementFactory.getPlatformMXBean(HotSpotDiagnosticMXBean.class);
        var useShenandoahGC = vm.getVMOption("UseShenandoahGC");
        assert useShenandoahGC.getValue().equals("true");
        System.out.println("UseShenandoahGC: " + useShenandoahGC.getValue());
        var shenandoahGCMode = vm.getVMOption("ShenandoahGCMode");
        assert shenandoahGCMode.getValue().equals("generational");
        System.out.println("ShenandoahGCMode: " + shenandoahGCMode.getValue());
        String collectors = ManagementFactory.getGarbageCollectorMXBeans().stream()
                .map(GarbageCollectorMXBean::getName).sorted().collect(Collectors.joining(", "));
        System.out.println("Collectors: " + collectors);
    }
}
