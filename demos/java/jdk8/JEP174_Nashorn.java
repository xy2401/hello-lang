import javax.script.ScriptEngine;
import javax.script.ScriptEngineManager;

public class JEP174_Nashorn {
    public static void main(String[] args) throws Exception {
        ScriptEngine engine = new ScriptEngineManager().getEngineByName("nashorn");
        if (engine == null) throw new IllegalStateException("Nashorn unavailable");
        engine.put("factor", 6);
        Number result = (Number) engine.eval("factor * 7");
        assert result.doubleValue() == 42;
        System.out.println("Engine: " + engine.getFactory().getEngineName());
        System.out.println("JS result: " + result.intValue());
    }
}
